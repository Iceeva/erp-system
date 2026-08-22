import prisma from "../../config/db.js";

export const checkIn = (employeeId) =>
  prisma.attendance.create({ data: { employeeId, checkIn: new Date() } });

export const checkOut = async (employeeId) => {
  const record = await prisma.attendance.findFirst({
    where: { employeeId, checkOut: null },
    orderBy: { checkIn: "desc" },
  });
  if (!record) throw new Error("Aucun pointage d'entrée ouvert pour cet employé");
  return prisma.attendance.update({ where: { id: record.id }, data: { checkOut: new Date() } });
};

export const getAttendance = () =>
  prisma.attendance
    .findMany({
      include: { employee: { select: { name: true } } },
      orderBy: { checkIn: "desc" },
    })
    .then((rows) => rows.map((r) => ({ ...r, employeeName: r.employee?.name })));
