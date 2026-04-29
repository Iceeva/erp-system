import * as service from "./notifications.service.js";

export const getAll = (req, res) => {
  const data = service.getUserNotifications(req.user.id);
  res.json(data);
};

export const markRead = (req, res) => {
  const notif = service.markAsRead(req.params.id);
  res.json(notif);
};