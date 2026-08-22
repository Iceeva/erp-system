import prisma from "../../config/db.js";

export const generatePayroll = (employee, period) => {
  const base = employee.salary;
  const deductions = base * 0.1;
  const net = base - deductions;
  const p = period || new Date().toISOString().slice(0, 7); // YYYY-MM

  return prisma.payroll.upsert({
    where: { employeeId_period: { employeeId: employee.id, period: p } },
    update: { baseSalary: base, deductions, netSalary: net },
    create: {
      employeeId: employee.id,
      period: p,
      baseSalary: base,
      deductions,
      netSalary: net,
      status: "en attente",
    },
  });
};

export const getPayroll = () =>
  prisma.payroll
    .findMany({
      include: { employee: { select: { name: true, position: true } } },
      orderBy: { createdAt: "desc" },
    })
    .then((rows) =>
      rows.map((r) => ({ ...r, employeeName: r.employee?.name, position: r.employee?.position }))
    );

export const updatePayrollStatus = (id, status) =>
  prisma.payroll.update({ where: { id }, data: { status } });
