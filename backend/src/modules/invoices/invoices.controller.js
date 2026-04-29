import * as service from "./invoices.service.js";
import { generateInvoicePDF } from "../../utils/pdfGenerator.js";

export const create = (req, res) => {
  try {
    const invoice = service.createInvoice(req.body, req.user);
    const pdf = generateInvoicePDF(invoice);

    res.json({ invoice, pdf });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const getAll = (req, res) => {
  res.json(service.getInvoices());
};

export const update = (req, res) => {
  try {
    const inv = service.updateStatus(req.params.id, req.body.status);
    res.json(inv);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};