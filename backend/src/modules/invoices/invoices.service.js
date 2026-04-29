import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";
import { generateInvoiceNumber } from "../../utils/invoiceNumber.js";

const path = "src/database/invoices.json";

const calculateTotals = (items) => {
  let subtotal = 0;

  items.forEach(item => {
    subtotal += item.quantity * item.price;
  });

  const tax = subtotal * 0.18;
  const total = subtotal + tax;

  return { subtotal, tax, total };
};

export const createInvoice = (data, user) => {
  const invoices = readJSON(path);

  const totals = calculateTotals(data.items);

  const invoice = {
    id: uuidv4(),
    number: generateInvoiceNumber(),
    client: data.client,
    items: data.items,
    ...totals,
    status: "pending",
    createdBy: user.id,
    createdAt: new Date()
  };

  invoices.push(invoice);
  writeJSON(path, invoices);

  return invoice;
};

export const getInvoices = () => readJSON(path);

export const updateStatus = (id, status) => {
  const invoices = readJSON(path);

  const invoice = invoices.find(i => i.id === id);
  if (!invoice) throw new Error("Facture introuvable");

  invoice.status = status;
  writeJSON(path, invoices);

  return invoice;
};