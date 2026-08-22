import prisma from "../../config/db.js";
import { createNotification } from "../notifications/notifications.service.js";

export const createLeaveRequest = async (data, user) => {
  const employee = data.employeeId
    ? await prisma.employee.findUnique({ where: { id: data.employeeId } })
    : await prisma.employee.findUnique({ where: { userId: user.id } });

  if (!employee) throw new Error("Fiche employé introuvable pour cet utilisateur");

  const request = await prisma.leaveRequest.create({
    data: {
      employeeId: employee.id,
      requestedById: user.id,
      type: data.type || "CONGE_PAYE",
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      reason: data.reason || "",
    },
    include: { employee: true },
  });

  // Notifier les RH / admin
  const managers = await prisma.user.findMany({ where: { role: { in: ["admin", "rh"] } } });
  await Promise.all(
    managers.map((m) =>
      createNotification({
        userId: m.id,
        title: "Nouvelle demande de congé",
        message: `${employee.name} a demandé un congé du ${data.startDate} au ${data.endDate}`,
        type: "info",
      })
    )
  );

  return request;
};

export const getLeaveRequests = async (filters = {}) => {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.employeeId) where.employeeId = filters.employeeId;
  return prisma.leaveRequest.findMany({
    where,
    include: { employee: { select: { name: true, department: true } } },
    orderBy: { createdAt: "desc" },
  });
};

export const decide = async (id, status, decidedBy, note) => {
  const request = await prisma.leaveRequest.update({
    where: { id },
    data: { status, approvedById: decidedBy.id, approvedAt: new Date(), decisionNote: note },
    include: { employee: { include: { user: true } } },
  });

  if (request.employee.user) {
    await createNotification({
      userId: request.employee.user.id,
      title: status === "approved" ? "Congé approuvé" : "Congé refusé",
      message:
        status === "approved"
          ? "Votre demande de congé a été approuvée."
          : `Votre demande de congé a été refusée. ${note || ""}`,
      type: status === "approved" ? "success" : "warning",
    });
  }

  return request;
};
