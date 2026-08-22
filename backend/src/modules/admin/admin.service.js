import prisma from "../../config/db.js";

export const getAdminStats = async () => {
  const [totalUsers, activeUsers, paidAgg, recentLogs, byRole] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { active: true } }),
    prisma.invoice.aggregate({ where: { status: "paid" }, _sum: { total: true } }),
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.user.groupBy({ by: ["role"], _count: { role: true } }),
  ]);

  const usersByRole = { admin: 0, rh: 0, comptable: 0, employe: 0 };
  byRole.forEach((r) => (usersByRole[r.role] = r._count.role));

  return {
    totalUsers,
    activeUsers,
    totalRevenue: paidAgg._sum.total || 0,
    recentLogs,
    usersByRole,
  };
};

export const getGlobalStats = async () => {
  const [
    totalEmployees,
    totalInvoices,
    totalDocuments,
    totalStockItems,
    pendingLeaves,
    lowStockCount,
  ] = await Promise.all([
    prisma.employee.count(),
    prisma.invoice.count(),
    prisma.document.count(),
    prisma.stockItem.count(),
    prisma.leaveRequest.count({ where: { status: "pending" } }),
    prisma.stockItem.count(),
  ]);

  const lowStockItems = await prisma.stockItem.findMany();
  const lowStock = lowStockItems.filter((s) => s.quantity <= s.minStock).length;

  return {
    totalEmployees,
    totalInvoices,
    totalDocuments,
    totalStockItems,
    pendingLeaves,
    lowStock,
  };
};

// Journal d'activité
export const logActivity = async (action, userId, details = {}) => {
  try {
    await prisma.activityLog.create({
      data: {
        action,
        userId: userId || null,
        details,
        ip: details.ip || "unknown",
      },
    });
  } catch (e) {
    console.error("⚠️ Impossible d'enregistrer le log:", e.message);
  }
};

export const getLogs = async (filters = {}) => {
  const where = {};
  if (filters.type) where.action = filters.type;
  if (filters.userId) where.userId = filters.userId;
  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
    if (filters.endDate) where.createdAt.lte = new Date(filters.endDate);
  }

  const page = parseInt(filters.page) || 1;
  const limit = parseInt(filters.limit) || 50;

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: { user: { select: { firstName: true, lastName: true, email: true } } },
    }),
    prisma.activityLog.count({ where }),
  ]);

  return { logs, total, page, totalPages: Math.ceil(total / limit) };
};

// Paramètres système (ligne unique id=1)
export const getSettings = async () => {
  let settings = await prisma.settings.findUnique({ where: { id: 1 } });
  if (!settings) {
    settings = await prisma.settings.create({ data: { id: 1 } });
  }
  return settings;
};

export const updateSettings = async (updates) => {
  delete updates.id;
  await getSettings(); // s'assure que la ligne existe
  return prisma.settings.update({ where: { id: 1 }, data: updates });
};

// "Backup" applicatif : export JSON complet de toutes les tables
export const createBackup = async () => {
  const [
    users,
    employees,
    contracts,
    payrolls,
    attendances,
    leaveRequests,
    clients,
    invoices,
    documents,
    messages,
    notifications,
    appointments,
    stockItems,
    settings,
  ] = await Promise.all([
    prisma.user.findMany(),
    prisma.employee.findMany(),
    prisma.contract.findMany(),
    prisma.payroll.findMany(),
    prisma.attendance.findMany(),
    prisma.leaveRequest.findMany(),
    prisma.client.findMany(),
    prisma.invoice.findMany(),
    prisma.document.findMany(),
    prisma.message.findMany(),
    prisma.notification.findMany(),
    prisma.appointment.findMany(),
    prisma.stockItem.findMany({ include: { movements: true } }),
    prisma.settings.findMany(),
  ]);

  const usersSafe = users.map(({ password, ...u }) => u);

  return {
    generatedAt: new Date().toISOString(),
    data: {
      users: usersSafe,
      employees,
      contracts,
      payrolls,
      attendances,
      leaveRequests,
      clients,
      invoices,
      documents,
      messages,
      notifications,
      appointments,
      stockItems,
      settings,
    },
  };
};
