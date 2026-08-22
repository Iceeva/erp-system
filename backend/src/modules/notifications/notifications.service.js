import prisma from "../../config/db.js";

export const createNotification = (data) =>
  prisma.notification.create({
    data: {
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type || "info",
      link: data.link,
    },
  });

export const getUserNotifications = (userId) =>
  prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 50 });

export const markAsRead = (id) =>
  prisma.notification.update({ where: { id }, data: { read: true } });

export const markAllAsRead = (userId) =>
  prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
