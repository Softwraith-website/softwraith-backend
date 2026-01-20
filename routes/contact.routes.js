import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import {
  submitContactForm,
  getAllContacts,
} from "../controllers/contact.controller.js";

const router = express.Router();

// Public route
router.post("/", submitContactForm);

// Admin-only route
router.get("/", authMiddleware, adminMiddleware, getAllContacts);

export default router;
