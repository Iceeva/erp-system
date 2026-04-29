import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";

const path = "src/database/employees.json";

export const createEmployee = (data) => {
  const employees = readJSON(path);

  const employee = {
    id: uuidv4(),
    name: data.name,
    email: data.email,
    position: data.position,
    salary: data.salary,
    status: "active",
    createdAt: new Date()
  };

  employees.push(employee);
  writeJSON(path, employees);

  return employee;
};

export const getEmployees = () => readJSON(path);

export const updateEmployee = (id, data) => {
  const employees = readJSON(path);
  const emp = employees.find(e => e.id === id);

  if (!emp) throw new Error("Employé introuvable");

  Object.assign(emp, data);
  writeJSON(path, employees);

  return emp;
};

export const deleteEmployee = (id) => {
  let employees = readJSON(path);
  employees = employees.filter(e => e.id !== id);
  writeJSON(path, employees);
};