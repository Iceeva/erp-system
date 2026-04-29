import express from "express";
import { upload } from "../../utils/upload.js";
import { protect } from "../../middleware/authMiddleware.js";
import * as ctrl from "./documents.controller.js";

const router = express.Router();

router.post("/", protect, upload.single("file"), ctrl.uploadDoc);
router.get("/", protect, ctrl.getDocs);
router.delete("/:id", protect, ctrl.deleteDoc);

export default router;