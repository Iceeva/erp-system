import * as service from "./employees.service.js";

export const create = (req, res) => {
  res.json(service.createEmployee(req.body));
};

export const getAll = (req, res) => {
  res.json(service.getEmployees());
};

export const update = (req, res) => {
  res.json(service.updateEmployee(req.params.id, req.body));
};

export const remove = (req, res) => {
  service.deleteEmployee(req.params.id);
  res.json({ message: "Supprimé" });
};