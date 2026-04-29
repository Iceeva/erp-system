// backend/src/modules/messaging/messaging.controller.js
import * as service from "./messaging.service.js";
import multer from "multer";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

// Configuration upload
const uploadDir = "uploads/chat";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }
}).single("file");

/**
 * Récupérer les messages
 */
export const getChat = (req, res) => {
  try {
    const { user1, user2 } = req.query;
    if (!user1 || !user2) {
      return res.status(400).json({ error: "Paramètres user1 et user2 requis" });
    }
    const messages = service.getMessages(user1, user2);
    res.json(messages);
  } catch (e) {
    console.error("❌ getChat error:", e);
    res.status(500).json({ error: e.message });
  }
};

/**
 * Récupérer les conversations d'un utilisateur
 */
export const getConversations = (req, res) => {
  try {
    const conversations = service.getUserConversations(req.user.id);
    res.json(conversations);
  } catch (e) {
    console.error("❌ getConversations error:", e);
    res.status(500).json({ error: e.message });
  }
};

/**
 * Envoyer un message via REST API
 */
export const sendMessage = (req, res) => {
  try {
    const message = service.saveMessage({
      ...req.body,
      sender: req.user.id,
      senderName: `${req.user.firstName} ${req.user.lastName}`,
      timestamp: new Date().toISOString()
    });
    res.status(201).json(message);
  } catch (e) {
    console.error("❌ sendMessage error:", e);
    res.status(400).json({ error: e.message });
  }
};

/**
 * Upload de fichier
 */
export const uploadFile = (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    
    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier" });
    }
    
    try {
      const fileUrl = `/uploads/chat/${req.file.filename}`;
      const message = service.saveMessage({
        sender: req.user.id,
        senderName: `${req.user.firstName} ${req.user.lastName}`,
        receiver: req.body.receiver,
        content: req.body.content || "",
        type: req.file.mimetype.startsWith("image/") ? "image" : "file",
        fileUrl,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        timestamp: new Date().toISOString()
      });
      
      res.status(201).json(message);
    } catch (e) {
      console.error("❌ uploadFile error:", e);
      res.status(400).json({ error: e.message });
    }
  });
};

/**
 * Marquer comme lu
 */
export const markRead = (req, res) => {
  try {
    const { messageIds } = req.body;
    service.markAsRead(messageIds, req.user.id);
    res.json({ success: true });
  } catch (e) {
    console.error("❌ markRead error:", e);
    res.status(400).json({ error: e.message });
  }
};

/**
 * Modifier un message
 */
export const updateMessage = (req, res) => {
  try {
    const message = service.updateMessage(req.params.id, req.user.id, req.body.content);
    res.json(message);
  } catch (e) {
    console.error("❌ updateMessage error:", e);
    res.status(400).json({ error: e.message });
  }
};

/**
 * Supprimer un message
 */
export const deleteMessage = (req, res) => {
  try {
    const message = service.deleteMessage(req.params.id, req.user.id);
    res.json(message);
  } catch (e) {
    console.error("❌ deleteMessage error:", e);
    res.status(400).json({ error: e.message });
  }
};