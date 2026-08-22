import express from "express";
import * as ctrl from "./auth.controller.js";

const router = express.Router();

router.get("/verify", ctrl.verify);
router.post("/login", ctrl.login);
router.post("/register", ctrl.register);

export default router;
