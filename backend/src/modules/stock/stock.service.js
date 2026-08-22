import prisma from "../../config/db.js";
import { createNotification } from "../notifications/notifications.service.js";

export const createProduct = (data) =>
  prisma.stockItem.create({
    data: {
      name: data.name,
      category: data.category,
      quantity: parseInt(data.quantity) || 0,
      minStock: parseInt(data.minStock) || 5,
      price: parseFloat(data.price) || 0,
      unit: data.unit || "pièce",
    },
  });

export const getProducts = () =>
  prisma.stockItem.findMany({
    include: { movements: { orderBy: { date: "desc" }, take: 20 } },
    orderBy: { createdAt: "desc" },
  });

export const updateStock = async (id, type, quantity, note, notifyUsers) => {
  const product = await prisma.stockItem.findUnique({ where: { id } });
  if (!product) throw new Error("Produit introuvable");

  const qty = parseInt(quantity) || 0;
  const newQuantity = type === "IN" ? product.quantity + qty : product.quantity - qty;
  if (newQuantity < 0) throw new Error("Stock insuffisant");

  const updated = await prisma.stockItem.update({
    where: { id },
    data: {
      quantity: newQuantity,
      movements: { create: { type, quantity: qty, note } },
    },
    include: { movements: { orderBy: { date: "desc" }, take: 20 } },
  });

  if (newQuantity <= updated.minStock && notifyUsers?.length) {
    await Promise.all(
      notifyUsers.map((u) =>
        createNotification({
          userId: u.id,
          title: "Stock faible",
          message: `${updated.name} est en stock faible (${newQuantity} restants)`,
          type: "warning",
        })
      )
    );
  }

  return updated;
};

export const getLowStock = async () => {
  const items = await prisma.stockItem.findMany();
  return items.filter((p) => p.quantity <= p.minStock);
};
