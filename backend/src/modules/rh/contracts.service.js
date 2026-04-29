import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";

const path = "src/database/contracts.json";

export const createContract = (data) => {
  const contracts = readJSON(path);

  const contract = {
    id: uuidv4(),
    employeeId: data.employeeId,
    type: data.type, // CDI, CDD, freelance
    startDate: data.startDate,
    endDate: data.endDate,
    salary: data.salary,
    signed: false,
    content: generateContractText(data),
    createdAt: new Date()
  };

  contracts.push(contract);
  writeJSON(path, contracts);

  return contract;
};

const generateContractText = (data) => {
  return `
CONTRAT ${data.type}

Employé: ${data.employeeName}
Poste: ${data.position}
Salaire: ${data.salary}

Date début: ${data.startDate}
Date fin: ${data.endDate || "Illimitée"}
`;
};

export const signContract = (id) => {
  const contracts = readJSON(path);
  const contract = contracts.find(c => c.id === id);

  contract.signed = true;
  contract.signedAt = new Date();

  writeJSON(path, contracts);

  return contract;
};

export const getContracts = () => readJSON(path);