import * as service from "./leaves.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await service.createLeaveRequest(req.body, req.user));
});

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getLeaveRequests(req.query));
});

export const approve = asyncHandler(async (req, res) => {
  res.json(await service.decide(req.params.id, "approved", req.user, req.body.note));
});

export const reject = asyncHandler(async (req, res) => {
  res.json(await service.decide(req.params.id, "rejected", req.user, req.body.note));
});
