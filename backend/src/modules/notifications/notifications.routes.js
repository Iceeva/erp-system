import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import * as ctrl from "./notifications.controller.js";

const router = express.Router();

router.get("/", protect, ctrl.getAll);
router.patch("/:id/read", protect, ctrl.markRead);

export default router;