console.log("✅ auth.routes.js loaded");

import express from "express";
import {
  registerUser,
  loginUser,
} from "../controllers/auth.controller.js";

const router = express.Router();

// TEST ROUTE (CRITICAL)
router.post("/test", (req, res) => {
  res.json({ ok: true });
});

router.post("/register", registerUser);
router.post("/login", loginUser);

export default router;
