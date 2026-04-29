import { readJSON } from "../../utils/fileHandler.js";

export const getDashboardStats = () => {
  const invoices = readJSON("src/database/invoices.json");
  const employees = readJSON("src/database/employees.json");
  const stock = readJSON("src/database/stock.json");

  const revenue = invoices
    .filter(i => i.status === "paid")
    .reduce((sum, i) => sum + i.total, 0);

  const pending = invoices.filter(i => i.status === "pending").length;

  const totalEmployees = employees.length;

  const lowStock = stock.filter(p => p.quantity <= p.minStock).length;

  const stockValue = stock.reduce(
    (sum, p) => sum + p.quantity * p.price,
    0
  );

  return {
    revenue,
    pending,
    totalEmployees,
    lowStock,
    stockValue
  };
};