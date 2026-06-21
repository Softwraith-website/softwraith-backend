import express from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  changePassword,
  logoutUser,
} from "../controllers/authController.js";
import { googleAuth } from "../controllers/googleAuth.controller.js";
import { protect } from "../middlewares/authMiddleware.js";
import { rateLimit } from "../middlewares/securityMiddleware.js";
import { validate } from "../middlewares/validate.js";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from "../validators/auth.validator.js";

const router = express.Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 25 });

router.post("/register", authLimiter, validate(registerSchema), registerUser);
router.post("/login", authLimiter, validate(loginSchema), loginUser);
router.post("/logout", logoutUser);
router.post("/google", authLimiter, googleAuth);
router.get("/me", protect, getCurrentUser);
router.put("/password", protect, validate(changePasswordSchema), changePassword);
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password/:token", authLimiter, validate(resetPasswordSchema), resetPassword);

export default router;
