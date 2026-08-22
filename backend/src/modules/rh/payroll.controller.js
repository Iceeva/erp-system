import * as service from "./payroll.service.js";
import prisma from "../../config/db.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getAll = asyncHandler(async (req, res) => {
  res.json(await service.getPayroll());
});

export const generate = asyncHandler(async (req, res) => {
  const employees = await prisma.employee.findMany({ where: { status: "active" } });
  const results = await Promise.all(
    employees.map((emp) => service.generatePayroll(emp, req.body?.period))
  );
  res.json(results);
});

export const updateStatus = asyncHandler(async (req, res) => {
  res.json(await service.updatePayrollStatus(req.params.id, req.body.status));
});
