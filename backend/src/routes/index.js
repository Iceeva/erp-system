import express from "express";

import auth from "../modules/auth/auth.routes.js";
import users from "../modules/users/users.routes.js";
import documents from "../modules/documents/documents.routes.js";
import invoices from "../modules/invoices/invoices.routes.js";
import clients from "../modules/clients/clients.routes.js";
import rh from "../modules/rh/rh.routes.js";
import leaves from "../modules/leaves/leaves.routes.js";
import stock from "../modules/stock/stock.routes.js";
import messaging from "../modules/messaging/messaging.routes.js";
import notifications from "../modules/notifications/notifications.routes.js";
import analytics from "../modules/analytics/analytics.routes.js";
import appointments from "../modules/appointments/appointments.routes.js";
import admin from "../modules/admin/admin.routes.js";

const router = express.Router();

router.use("/auth", auth);
router.use("/users", users);
router.use("/documents", documents);
router.use("/invoices", invoices);
router.use("/clients", clients);
router.use("/rh", rh);
router.use("/leaves", leaves);
router.use("/stock", stock);
router.use("/messages", messaging);
router.use("/notifications", notifications);
router.use("/analytics", analytics);
router.use("/appointments", appointments);
router.use("/admin", admin);

export default router;
