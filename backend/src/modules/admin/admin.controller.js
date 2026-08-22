import * as service from "./admin.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAdminDashboard = asyncHandler(async (req, res) => {
  res.json(await service.getAdminStats());
});

export const getLogs = asyncHandler(async (req, res) => {
  const { type, userId, startDate, endDate, page, limit } = req.query;
  res.json(await service.getLogs({ type, userId, startDate, endDate, page, limit }));
});

export const getSettings = asyncHandler(async (req, res) => {
  res.json(await service.getSettings());
});

export const updateSettings = asyncHandler(async (req, res) => {
  res.json(await service.updateSettings(req.body));
});

export const createBackup = asyncHandler(async (req, res) => {
  res.json(await service.createBackup());
});

export const getGlobalStats = asyncHandler(async (req, res) => {
  res.json(await service.getGlobalStats());
});
