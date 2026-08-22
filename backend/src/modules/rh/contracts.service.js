import prisma from "../../config/db.js";

const generateContractText = (data, employeeName) => `
CONTRAT ${data.type}

Employé : ${employeeName}
Poste : ${data.position || ""}
Salaire : ${data.salary}

Date début : ${data.startDate}
Date fin : ${data.endDate || "Illimitée"}
Horaires : ${data.workingHours || "40h/semaine"}
Avantages : ${data.benefits || "Aucun"}
Clauses : ${data.clauses || "Aucune"}
`.trim();

export const createContract = async (data) => {
  const employee = await prisma.employee.findUnique({ where: { id: data.employeeId } });
  if (!employee) throw new Error("Employé introuvable");

  return prisma.contract.create({
    data: {
      employeeId: data.employeeId,
      type: data.type,
      position: data.position || employee.position,
      salary: parseFloat(data.salary) || employee.salary,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      workingHours: data.workingHours,
      benefits: data.benefits,
      clauses: data.clauses,
      content: generateContractText(data, employee.name),
    },
  });
};

export const signContract = async (id) =>
  prisma.contract.update({ where: { id }, data: { signed: true, signedAt: new Date() } });

export const getContracts = () =>
  prisma.contract
    .findMany({
      include: { employee: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    })
    .then((rows) => rows.map((r) => ({ ...r, employeeName: r.employee?.name })));
