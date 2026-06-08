import express from "express";
import {
  changePassword,
  getCurrentUser,
  loginUser,
  registerUser,
  forgotPassword,
  resetPassword,
  logoutUser,
} from "../controllers/authController.js";
import { googleAuth } from "../controllers/googleAuth.controller.js";
import { protect } from "../middlewares/authMiddleware.js";
import { rateLimit } from "../middlewares/securityMiddleware.js";
import { validate, emailPattern } from "../middlewares/validate.js";

const router = express.Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 25 });

const registerSchema = {
  name: { required: true, label: "Name" },
  email: { required: true, pattern: emailPattern, patternMessage: "Enter a valid email address", label: "Email" },
  password: { required: true, minLength: 8, label: "Password" }
};

const loginSchema = {
  email: { required: true, pattern: emailPattern, patternMessage: "Enter a valid email address", label: "Email" },
  password: { required: true, label: "Password" }
};

const passwordSchema = {
  currentPassword: { required: true, label: "Current Password" },
  newPassword: { required: true, minLength: 8, label: "New Password" }
};

const forgotPasswordSchema = {
  email: { required: true, pattern: emailPattern, patternMessage: "Enter a valid email address", label: "Email" }
};

const resetPasswordSchema = {
  password: { required: true, minLength: 8, label: "Password" }
};

router.post("/register", authLimiter, validate(registerSchema), registerUser);
router.post("/login", authLimiter, validate(loginSchema), loginUser);
router.post("/logout", logoutUser);
router.post("/google", authLimiter, googleAuth);
router.get("/me", protect, getCurrentUser);
router.put("/password", protect, validate(passwordSchema), changePassword);
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password/:token", authLimiter, validate(resetPasswordSchema), resetPassword);

export default router;


