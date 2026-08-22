import prisma from "../../config/db.js";

export const getClients = () =>
  prisma.client.findMany({
    include: { _count: { select: { invoices: true } } },
    orderBy: { createdAt: "desc" },
  });

export const createClient = (data) =>
  prisma.client.create({
    data: { name: data.name, email: data.email, phone: data.phone, address: data.address },
  });

export const updateClient = (id, data) => {
  const patch = { ...data };
  delete patch.id;
  return prisma.client.update({ where: { id }, data: patch });
};

export const deleteClient = (id) => prisma.client.delete({ where: { id } });

export const getClientInvoices = (id) =>
  prisma.invoice.findMany({ where: { clientId: id }, orderBy: { createdAt: "desc" } });
