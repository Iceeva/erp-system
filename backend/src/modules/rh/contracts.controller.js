import * as service from "./contracts.service.js";

export const create = (req, res) => {
  res.json(service.createContract(req.body));
};

export const sign = (req, res) => {
  res.json(service.signContract(req.params.id));
};

export const getAll = (req, res) => {
  res.json(service.getContracts());
};