import express from "express";
import * as ctrl from "./admin.controller.js";
import { protect } from "../../middleware/authMiddleware.js";
import { authorize } from "../../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/stats", ctrl.getAdminDashboard);
router.get("/logs", ctrl.getLogs);
router.get("/settings", ctrl.getSettings);
router.patch("/settings", ctrl.updateSettings);
router.post("/backup", ctrl.createBackup);
router.get("/global-stats", ctrl.getGlobalStats);

export default router;