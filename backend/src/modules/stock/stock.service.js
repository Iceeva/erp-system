import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";

const path = "src/database/stock.json";

export const createProduct = (data) => {
  const stock = readJSON(path);

  const product = {
    id: uuidv4(),
    name: data.name,
    category: data.category,
    quantity: data.quantity || 0,
    minStock: data.minStock || 5,
    price: data.price || 0,
    movements: [],
    createdAt: new Date()
  };

  stock.push(product);
  writeJSON(path, stock);

  return product;
};

export const getProducts = () => readJSON(path);

export const updateStock = (id, type, quantity) => {
  const stock = readJSON(path);

  const product = stock.find(p => p.id === id);
  if (!product) throw new Error("Produit introuvable");

  if (type === "IN") {
    product.quantity += quantity;
  } else {
    product.quantity -= quantity;
    if (product.quantity < 0) {
      throw new Error("Stock insuffisant");
    }
  }

  product.movements.push({
    type,
    quantity,
    date: new Date()
  });

  writeJSON(path, stock);

  return product;
};

export const getLowStock = () => {
  const stock = readJSON(path);
  return stock.filter(p => p.quantity <= p.minStock);
};