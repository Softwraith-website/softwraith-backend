import express from "express";
import { protect } from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import {
  submitContactForm,
  getAllContacts,
} from "../controllers/contact.controller.js";

const router = express.Router();

// Public route
router.post("/", submitContactForm);

// Admin only route
router.get("/", protect, adminMiddleware, getAllContacts);

export default router;
