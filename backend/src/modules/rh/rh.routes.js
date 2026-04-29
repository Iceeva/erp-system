import express from "express";
import * as emp from "./employees.controller.js";
import * as con from "./contracts.controller.js";
import * as payroll from "./payroll.controller.js";
import * as attendance from "./attendance.controller.js";
import { protect } from "../../middleware/authMiddleware.js";
import { authorize } from "../../middleware/roleMiddleware.js";

const router = express.Router();

// Employés
router.post("/employees", protect, authorize("admin", "rh"), emp.create);
router.get("/employees", protect, emp.getAll);
router.patch("/employees/:id", protect, authorize("admin", "rh"), emp.update);
router.delete("/employees/:id", protect, authorize("admin", "rh"), emp.remove);

// Contrats
router.post("/contracts", protect, authorize("admin", "rh"), con.create);
router.get("/contracts", protect, con.getAll);
router.patch("/contracts/:id/sign", protect, authorize("admin", "rh"), con.sign);

// Paie
router.get("/payroll", protect, authorize("admin", "rh", "comptable"), payroll.getAll);
router.post("/payroll/generate", protect, authorize("admin", "rh"), payroll.generate);

// Présences
router.get("/attendance", protect, attendance.getAttendance);
router.post("/attendance/checkin", protect, attendance.checkIn);
router.post("/attendance/checkout", protect, attendance.checkOut);

export default router;