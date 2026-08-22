// backend/src/modules/messaging/messaging.controller.js
import * as service from "./messaging.service.js";
import { saveFile } from "../../utils/storage.js";
import { upload } from "../../utils/upload.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

export const getChat = asyncHandler(async (req, res) => {
  const { user1, user2 } = req.query;
  if (!user1 || !user2) {
    return res.status(400).json({ error: "Paramètres user1 et user2 requis" });
  }
  res.json(await service.getMessages(user1, user2));
});

export const getConversations = asyncHandler(async (req, res) => {
  res.json(await service.getUserConversations(req.user.id));
});

export const sendMessage = asyncHandler(async (req, res) => {
  const message = await service.saveMessage({
    ...req.body,
    sender: req.user.id,
    senderName: `${req.user.firstName} ${req.user.lastName}`,
  });
  res.status(201).json(message);
});

export const uploadFile = [
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "Aucun fichier" });

    const { url } = await saveFile(req.file.buffer, req.file.originalname, "chat");
    const message = await service.saveMessage({
      sender: req.user.id,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      receiver: req.body.receiver,
      content: req.body.content || "",
      type: req.file.mimetype.startsWith("image/") ? "image" : "file",
      fileUrl: url,
      fileName: req.file.originalname,
      fileSize: req.file.size,
    });
    res.status(201).json(message);
  }),
];

export const markRead = asyncHandler(async (req, res) => {
  await service.markAsRead(req.body.messageIds, req.user.id);
  res.json({ success: true });
});

export const updateMessage = asyncHandler(async (req, res) => {
  res.json(await service.updateMessage(req.params.id, req.user.id, req.body.content));
});

export const deleteMessage = asyncHandler(async (req, res) => {
  res.json(await service.deleteMessage(req.params.id, req.user.id));
});
