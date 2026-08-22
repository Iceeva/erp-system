import prisma from "../../config/db.js";

export const getAllAppointments = (query = {}) => {
  const where = {};
  if (query.month && query.year) {
    const month = parseInt(query.month);
    const year = parseInt(query.year);
    where.date = {
      gte: new Date(year, month - 1, 1),
      lt: new Date(year, month, 1),
    };
  }
  if (query.date) {
    const d = new Date(query.date);
    where.date = { gte: new Date(d.setHours(0, 0, 0, 0)), lt: new Date(d.setHours(23, 59, 59, 999)) };
  }
  return prisma.appointment.findMany({ where, orderBy: { date: "asc" } });
};

export const createAppointment = (body, user) =>
  prisma.appointment.create({
    data: {
      title: body.title,
      description: body.description || "",
      date: new Date(body.date),
      time: body.time || "09:00",
      duration: parseInt(body.duration) || 60,
      type: body.type || "meeting",
      participants: body.participants || "",
      location: body.location || "",
      color: body.color || "#3b82f6",
      createdById: user?.id,
    },
  });

export const deleteAppointment = async (id) => {
  await prisma.appointment.delete({ where: { id } });
  return { deleted: id };
};
