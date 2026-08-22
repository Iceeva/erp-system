import prisma from "../../config/db.js";

export const createEmployee = (data) =>
  prisma.employee.create({
    data: {
      name: data.name,
      email: data.email,
      position: data.position,
      salary: parseFloat(data.salary) || 0,
      department: data.department,
      phone: data.phone,
      address: data.address,
      startDate: data.startDate ? new Date(data.startDate) : null,
      contractType: data.contractType || undefined,
      status: data.status || "active",
    },
  });

export const getEmployees = () => prisma.employee.findMany({ orderBy: { createdAt: "desc" } });

export const getEmployeeById = (id) => prisma.employee.findUnique({ where: { id } });

export const updateEmployee = async (id, data) => {
  const patch = { ...data };
  delete patch.id;
  if (patch.salary !== undefined) patch.salary = parseFloat(patch.salary) || 0;
  if (patch.startDate) patch.startDate = new Date(patch.startDate);
  return prisma.employee.update({ where: { id }, data: patch });
};

export const deleteEmployee = (id) => prisma.employee.delete({ where: { id } });
