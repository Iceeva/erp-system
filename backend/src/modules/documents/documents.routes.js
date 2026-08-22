import express from "express";
import { upload } from "../../utils/upload.js";
import { protect } from "../../middleware/authMiddleware.js";
import * as ctrl from "./documents.controller.js";

const router = express.Router();

// Le frontend envoie un ou plusieurs fichiers sous le champ "files"
router.post("/upload", protect, upload.array("files", 10), ctrl.uploadDocs);
router.get("/", protect, ctrl.getDocs);
router.delete("/:id", protect, ctrl.deleteDoc);

export default router;
