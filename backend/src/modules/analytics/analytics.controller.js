import { getDashboardStats } from "./analytics.service.js";

export const dashboard = (req, res) => {
  res.json(getDashboardStats());
};

export const getReport = (req, res) => {
  const type = req.params.type;
  // Retourne des données selon le type (simulées ou depuis le service)
  // Ici on peut simplement renvoyer les données du service analytics enrichies
  const stats = getDashboardStats(); // ou un autre service
  let data;
  switch(type) {
    case "financial":
      data = {
        revenueByMonth: stats.revenueByMonth || [],
        expensesByCategory: stats.expensesByCategory || [],
        kpis: { totalRevenue: stats.revenue, totalExpenses: 0, totalProfit: 0 }
      };
      break;
    case "hr":
      data = {
        employeesByDepartment: [{ name: "Commercial", value: 35 }],
        headcountEvolution: []
      };
      break;
    default:
      data = {};
  }
  res.json({ data, kpis: data.kpis || {} });
};