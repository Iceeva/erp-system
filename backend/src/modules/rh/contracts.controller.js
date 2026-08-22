import * as service from "./contracts.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createContract(req.body));
});

export const sign = asyncHandler(async (req, res) => {
  res.json(await service.signContract(req.params.id));
});

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getContracts());
});
