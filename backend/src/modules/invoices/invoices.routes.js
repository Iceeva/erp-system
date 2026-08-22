import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import { authorize } from "../../middleware/roleMiddleware.js";
import * as ctrl from "./invoices.controller.js";

const router = express.Router();
router.use(protect);

router.post("/", authorize("admin", "comptable"), ctrl.create);
router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getOne);
router.patch("/:id", authorize("admin", "comptable"), ctrl.update);
router.get("/:id/pdf", ctrl.downloadPdf);

export default router;
