import * as service from "./notifications.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getUserNotifications(req.user.id));
});

export const markRead = asyncHandler(async (req, res) => {
  res.json(await service.markAsRead(req.params.id));
});

export const markAllRead = asyncHandler(async (req, res) => {
  res.json(await service.markAllAsRead(req.user.id));
});
