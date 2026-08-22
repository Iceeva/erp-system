import * as service from "./attendance.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAttendance = asyncHandler(async (req, res) => {
  res.json(await service.getAttendance());
});

export const checkIn = asyncHandler(async (req, res) => {
  const record = await service.checkIn(req.body.employeeId);
  res.json({ message: "Check-in enregistré", record });
});

export const checkOut = asyncHandler(async (req, res) => {
  const record = await service.checkOut(req.body.employeeId);
  res.json({ message: "Check-out enregistré", record });
});
