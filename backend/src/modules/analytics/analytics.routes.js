import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import * as ctrl from "./analytics.controller.js";

const router = express.Router();
router.use(protect);

router.get("/dashboard", ctrl.dashboard);
router.get("/reports/:type", ctrl.getReport); 

export default router;