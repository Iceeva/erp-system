import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import * as ctrl from "./invoices.controller.js";

const router = express.Router();

router.post("/", protect, ctrl.create);
router.get("/", protect, ctrl.getAll);
router.patch("/:id", protect, ctrl.update);

export default router;