// backend/src/modules/messaging/messaging.routes.js
import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import * as ctrl from "./messaging.controller.js";

const router = express.Router();

// Tous les utilisateurs authentifiés ont accès
router.use(protect);

// Messages
router.get("/", ctrl.getChat);
router.get("/conversations", ctrl.getConversations);
router.post("/send", ctrl.sendMessage);
router.post("/upload", ctrl.uploadFile);
router.patch("/read", ctrl.markRead);
router.patch("/:id", ctrl.updateMessage);
router.delete("/:id", ctrl.deleteMessage);

export default router;