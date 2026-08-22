import express from "express";
import * as emp from "./employees.controller.js";
import * as con from "./contracts.controller.js";
import * as payroll from "./payroll.controller.js";
import * as attendance from "./attendance.controller.js";
import { protect } from "../../middleware/authMiddleware.js";
import { authorize } from "../../middleware/roleMiddleware.js";

const router = express.Router();
router.use(protect);

// Employés
router.post("/employees", authorize("admin", "rh"), emp.create);
router.get("/employees", emp.getAll);
router.patch("/employees/:id", authorize("admin", "rh"), emp.update);
router.delete("/employees/:id", authorize("admin", "rh"), emp.remove);

// Contrats
router.post("/contracts", authorize("admin", "rh"), con.create);
router.get("/contracts", con.getAll);
router.patch("/contracts/:id/sign", authorize("admin", "rh"), con.sign);

// Paie
router.get("/payroll", authorize("admin", "rh", "comptable"), payroll.getAll);
router.post("/payroll/generate", authorize("admin", "rh"), payroll.generate);
router.patch("/payroll/:id/status", authorize("admin", "rh", "comptable"), payroll.updateStatus);

// Présences
router.get("/attendance", attendance.getAttendance);
router.post("/attendance/checkin", attendance.checkIn);
router.post("/attendance/checkout", attendance.checkOut);

export default router;
