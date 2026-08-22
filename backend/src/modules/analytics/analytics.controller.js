import * as service from "./analytics.service.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const dashboard = asyncHandler(async (req, res) => {
  res.json(await service.getDashboardStats());
});

export const getReport = asyncHandler(async (req, res) => {
  const type = req.params.type;
  let data = {};
  if (type === "financial") data = await service.getFinancialReport();
  else if (type === "hr") data = await service.getHrReport();
  res.json({ data, kpis: data.kpis || {} });
});
