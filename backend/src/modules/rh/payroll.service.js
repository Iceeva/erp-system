import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";

const path = "src/database/payroll.json";

export const generatePayroll = (employee) => {
  const payroll = readJSON(path);

  const net = employee.salary * 0.9;

  const slip = {
    id: uuidv4(),
    employeeId: employee.id,
    baseSalary: employee.salary,
    deductions: employee.salary * 0.1,
    netSalary: net,
    date: new Date()
  };

  payroll.push(slip);
  writeJSON(path, payroll);

  return slip;
};

export const getPayroll = () => readJSON(path);