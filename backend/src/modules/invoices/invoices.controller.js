import * as service from "./invoices.service.js";
import { streamInvoicePDF } from "../../utils/pdfGenerator.js";
import { getSettings } from "../admin/admin.service.js";
import { logActivity } from "../admin/admin.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  const invoice = await service.createInvoice(req.body, req.user);
  await logActivity("invoice.created", req.user.id, {
    invoiceId: invoice.id,
    client: invoice.clientName,
  });
  res.status(201).json({ invoice });
});

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getInvoices());
});

export const getOne = asyncHandler(async (req, res) => {
  const invoice = await service.getInvoiceById(req.params.id);
  if (!invoice) return res.status(404).json({ error: "Facture introuvable" });
  res.json(invoice);
});

export const update = asyncHandler(async (req, res) => {
  if (req.body.items) {
    return res.json(await service.updateInvoice(req.params.id, req.body));
  }
  res.json(await service.updateStatus(req.params.id, req.body.status));
});

export const downloadPdf = asyncHandler(async (req, res) => {
  const invoice = await service.getInvoiceById(req.params.id);
  if (!invoice) return res.status(404).json({ error: "Facture introuvable" });
  const settings = await getSettings();
  streamInvoicePDF(invoice, settings, res);
});
