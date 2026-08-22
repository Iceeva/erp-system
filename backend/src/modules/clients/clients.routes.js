import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import { authorize } from "../../middleware/roleMiddleware.js";
import * as ctrl from "./clients.controller.js";

const router = express.Router();
router.use(protect);

router.get("/", ctrl.getAll);
router.post("/", authorize("admin", "comptable"), ctrl.create);
router.patch("/:id", authorize("admin", "comptable"), ctrl.update);
router.delete("/:id", authorize("admin", "comptable"), ctrl.remove);
router.get("/:id/invoices", ctrl.invoices);

export default router;
