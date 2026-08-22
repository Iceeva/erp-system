import * as service from "./employees.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createEmployee(req.body));
});

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getEmployees());
});

export const update = asyncHandler(async (req, res) => {
  res.json(await service.updateEmployee(req.params.id, req.body));
});

export const remove = asyncHandler(async (req, res) => {
  await service.deleteEmployee(req.params.id);
  res.json({ message: "Supprimé" });
});
