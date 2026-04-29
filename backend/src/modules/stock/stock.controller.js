import * as service from "./stock.service.js";

export const create = (req, res) => {
  try {
    res.json(service.createProduct(req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const getAll = (req, res) => {
  res.json(service.getProducts());
};

export const update = (req, res) => {
  try {
    const { type, quantity } = req.body;
    res.json(service.updateStock(req.params.id, type, quantity));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

export const lowStock = (req, res) => {
  res.json(service.getLowStock());
};