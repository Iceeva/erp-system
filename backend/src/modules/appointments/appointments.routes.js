import express from "express";
import { protect } from "../../middleware/authMiddleware.js";
import * as ctrl from "./appointments.controller.js";

const router = express.Router();
router.use(protect);

router.get("/", ctrl.getAll);
router.post("/", ctrl.create);
router.delete("/:id", ctrl.remove);

export default router;