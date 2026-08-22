import * as service from "./appointments.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getAllAppointments(req.query));
});

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createAppointment(req.body, req.user));
});

export const remove = asyncHandler(async (req, res) => {
  await service.deleteAppointment(req.params.id);
  res.json({ message: "Rendez-vous supprimé" });
});
