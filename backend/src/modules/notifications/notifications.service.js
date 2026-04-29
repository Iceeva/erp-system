import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";

const path = "src/database/notifications.json";

export const createNotification = (data) => {
  const notifications = readJSON(path);

  const notif = {
    id: uuidv4(),
    userId: data.userId,
    title: data.title,
    message: data.message,
    type: data.type || "info",
    read: false,
    createdAt: new Date()
  };

  notifications.push(notif);
  writeJSON(path, notifications);

  return notif;
};

export const getUserNotifications = (userId) => {
  const notifications = readJSON(path);
  return notifications.filter(n => n.userId === userId);
};

export const markAsRead = (id) => {
  const notifications = readJSON(path);
  const notif = notifications.find(n => n.id === id);

  if (notif) notif.read = true;

  writeJSON(path, notifications);
  return notif;
};