// backend/src/modules/users/users.routes.js
import express from "express";
import * as ctrl from "./users.controller.js";
import { protect } from "../../middleware/authMiddleware.js";
import { authorize } from "../../middleware/roleMiddleware.js";

const router = express.Router();

// ✅ Route accessible à TOUS les utilisateurs authentifiés (pour la messagerie)
router.get("/", protect, ctrl.getAllUsers);

// ✅ Route upload avatar - accessible à l'utilisateur connecté
router.post("/:id/avatar", protect, ctrl.uploadAvatar);

// 🔒 Routes réservées à l'admin
router.post("/", protect, authorize("admin"), ctrl.create);
router.delete("/:id", protect, authorize("admin"), ctrl.remove);
router.patch("/:id/admin-reset-password", protect, authorize("admin"), ctrl.adminResetPassword);
router.patch("/:id/toggle-active", protect, authorize("admin"), ctrl.toggleActive);
router.get("/role/:role", protect, authorize("admin"), ctrl.getUsersByRole);
router.get("/department/:department", protect, authorize("admin"), ctrl.getUsersByDepartment);
router.get("/inactive", protect, authorize("admin"), ctrl.getInactiveUsers);

// ✅ Routes accessibles à l'utilisateur concerné
router.get("/:id", protect, ctrl.getUserById);
router.patch("/:id", protect, ctrl.update);
router.patch("/profile/update", protect, ctrl.updateProfile);
router.patch("/profile/change-password", protect, ctrl.changePassword);

export default router;