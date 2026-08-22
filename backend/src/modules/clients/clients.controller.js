import * as service from "./clients.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAll = asyncHandler(async (req, res) => res.json(await service.getClients()));
export const create = asyncHandler(async (req, res) =>
  res.status(201).json(await service.createClient(req.body))
);
export const update = asyncHandler(async (req, res) =>
  res.json(await service.updateClient(req.params.id, req.body))
);
export const remove = asyncHandler(async (req, res) => {
  await service.deleteClient(req.params.id);
  res.json({ message: "Client supprimé" });
});
export const invoices = asyncHandler(async (req, res) =>
  res.json(await service.getClientInvoices(req.params.id))
);
