import * as service from "./stock.service.js";
import prisma from "../../config/db.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createProduct(req.body));
});

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getProducts());
});

export const update = asyncHandler(async (req, res) => {
  const { type, quantity, note } = req.body;
  const managers = await prisma.user.findMany({ where: { role: { in: ["admin", "rh"] } } });
  res.json(await service.updateStock(req.params.id, type, quantity, note, managers));
});

export const lowStock = asyncHandler(async (req, res) => {
  res.json(await service.getLowStock());
});
