import prisma from "../../config/db.js";

const calculateTotals = (items, taxRate) => {
  const subtotal = items.reduce((sum, i) => sum + (i.quantity || 0) * (i.price || 0), 0);
  const tax = subtotal * (taxRate / 100);
  return { subtotal, tax, total: subtotal + tax };
};

// Génère un numéro de facture unique et séquentiel de façon atomique
// (important en environnement serverless où plusieurs invocations peuvent
// s'exécuter en parallèle — un simple compteur en mémoire ne suffit pas).
const nextInvoiceNumber = async (tx) => {
  const settings = await tx.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {},
  });
  const number = settings.invoiceNextNumber;
  await tx.settings.update({ where: { id: 1 }, data: { invoiceNextNumber: number + 1 } });
  const year = new Date().getFullYear();
  return `${settings.invoicePrefix}-${year}-${String(number).padStart(4, "0")}`;
};

export const createInvoice = async (data, user) => {
  const settings = await prisma.settings.upsert({ where: { id: 1 }, update: {}, create: {} });
  const totals = calculateTotals(data.items || [], settings.taxRate);

  let clientId = data.clientId || null;
  let clientName = data.client?.name || data.clientName;
  let clientEmail = data.client?.email || data.clientEmail;

  // Si un nom de client est fourni sans clientId, on le crée/relie automatiquement (mini-CRM)
  if (!clientId && clientName) {
    const existing = clientEmail
      ? await prisma.client.findFirst({ where: { email: clientEmail } })
      : null;
    const client =
      existing ||
      (await prisma.client.create({ data: { name: clientName, email: clientEmail } }));
    clientId = client.id;
  }

  return prisma.$transaction(async (tx) => {
    const number = await nextInvoiceNumber(tx);
    return tx.invoice.create({
      data: {
        number,
        clientId,
        clientName,
        clientEmail,
        items: data.items,
        ...totals,
        status: "pending",
        createdById: user.id,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        notes: data.notes,
      },
    });
  });
};

export const getInvoices = () =>
  prisma.invoice.findMany({
    include: { client: true, createdBy: { select: { firstName: true, lastName: true } } },
    orderBy: { createdAt: "desc" },
  });

export const getInvoiceById = (id) =>
  prisma.invoice.findUnique({ where: { id }, include: { client: true } });

export const updateInvoice = async (id, data) => {
  const existing = await prisma.invoice.findUnique({ where: { id } });
  if (!existing) throw new Error("Facture introuvable");

  const settings = await prisma.settings.upsert({ where: { id: 1 }, update: {}, create: {} });
  const totals = data.items ? calculateTotals(data.items, settings.taxRate) : {};

  const patch = {
    ...(data.items && { items: data.items, ...totals }),
    ...(data.status && { status: data.status }),
    ...(data.notes !== undefined && { notes: data.notes }),
    ...(data.dueDate && { dueDate: new Date(data.dueDate) }),
  };

  if (data.client?.name) patch.clientName = data.client.name;
  if (data.client?.email !== undefined) patch.clientEmail = data.client.email;
  if (data.status === "paid" && existing.status !== "paid") patch.paidAt = new Date();

  return prisma.invoice.update({ where: { id }, data: patch });
};

export const updateStatus = async (id, status) => {
  const patch = { status };
  if (status === "paid") patch.paidAt = new Date();
  const invoice = await prisma.invoice.findUnique({ where: { id } });
  if (!invoice) throw new Error("Facture introuvable");
  return prisma.invoice.update({ where: { id }, data: patch });
};
