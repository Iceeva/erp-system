import * as service from "./payroll.service.js";

export const getAll = (req, res) => {
  try {
    const data = service.getPayroll();
    // Ici on pourrait filtrer par période si besoin
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

export const generate = (req, res) => {
  // Logique simplifiée : on génère pour tous les employés actifs
  // Normalement on utiliserait employees.service pour ça, mais on peut simuler.
  try {
    const employees = require("../../database/employees.json"); // ou readJSON
    const results = employees
      .filter(e => e.status === "active")
      .map(emp => service.generatePayroll(emp));
    res.json(results);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};