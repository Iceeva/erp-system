import prisma from "../../config/db.js";

export const getDashboardStats = async () => {
  const [paidAgg, pending, totalEmployees, stock, invoicesLast12] = await Promise.all([
    prisma.invoice.aggregate({ where: { status: "paid" }, _sum: { total: true } }),
    prisma.invoice.count({ where: { status: "pending" } }),
    prisma.employee.count(),
    prisma.stockItem.findMany(),
    prisma.invoice.findMany({
      where: { createdAt: { gte: new Date(Date.now() - 365 * 24 * 3600 * 1000) } },
      select: { total: true, status: true, createdAt: true },
    }),
  ]);

  const lowStock = stock.filter((p) => p.quantity <= p.minStock).length;
  const stockValue = stock.reduce((sum, p) => sum + p.quantity * p.price, 0);

  const revenueByMonth = buildMonthlySeries(invoicesLast12);

  return {
    revenue: paidAgg._sum.total || 0,
    pending,
    totalEmployees,
    lowStock,
    stockValue,
    revenueByMonth,
  };
};

const buildMonthlySeries = (invoices) => {
  const months = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, month: d.toLocaleDateString("fr-FR", { month: "short" }), revenue: 0 });
  }
  const byKey = Object.fromEntries(months.map((m) => [m.key, m]));
  invoices
    .filter((i) => i.status === "paid")
    .forEach((i) => {
      const d = new Date(i.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (byKey[key]) byKey[key].revenue += i.total;
    });
  return months.map(({ key, ...rest }) => rest);
};

export const getFinancialReport = async () => {
  const stats = await getDashboardStats();
  const invoices = await prisma.invoice.findMany();
  const totalRevenue = invoices.filter((i) => i.status === "paid").reduce((s, i) => s + i.total, 0);
  const totalPending = invoices.filter((i) => i.status === "pending").reduce((s, i) => s + i.total, 0);
  return {
    revenueByMonth: stats.revenueByMonth,
    kpis: {
      totalRevenue,
      totalPending,
      invoiceCount: invoices.length,
      paidCount: invoices.filter((i) => i.status === "paid").length,
    },
  };
};

export const getHrReport = async () => {
  const employees = await prisma.employee.findMany();
  const byDept = {};
  employees.forEach((e) => {
    const dept = e.department || "Non assigné";
    byDept[dept] = (byDept[dept] || 0) + 1;
  });
  const employeesByDepartment = Object.entries(byDept).map(([name, value]) => ({ name, value }));
  const leaves = await prisma.leaveRequest.groupBy({ by: ["status"], _count: { status: true } });
  return {
    employeesByDepartment,
    totalEmployees: employees.length,
    activeEmployees: employees.filter((e) => e.status === "active").length,
    leavesByStatus: leaves.map((l) => ({ status: l.status, count: l._count.status })),
  };
};
