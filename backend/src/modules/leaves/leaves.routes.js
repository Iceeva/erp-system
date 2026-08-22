import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import { authorize } from "../../middleware/roleMiddleware.js";
import * as ctrl from "./leaves.controller.js";

const router = express.Router();
router.use(protect);

router.get("/", ctrl.getAll);
router.post("/", ctrl.create);
router.patch("/:id/approve", authorize("admin", "rh"), ctrl.approve);
router.patch("/:id/reject", authorize("admin", "rh"), ctrl.reject);

export default router;
