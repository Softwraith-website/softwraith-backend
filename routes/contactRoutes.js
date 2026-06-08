import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";
import { validate, emailPattern } from "../middlewares/validate.js";
import {
  deleteContact,
  submitContactForm,
  getAllContacts,
  updateContact,
} from "../controllers/contactController.js";

const router = express.Router();

const contactSchema = {
  name: { required: true, label: "Name" },
  email: { required: true, pattern: emailPattern, patternMessage: "Enter a valid email address", label: "Email" },
  message: { required: true, label: "Message" }
};

// Public route
router.post("/", validate(contactSchema), submitContactForm);

// Admin-only route
router.get("/", protect, adminOnly, getAllContacts);
router.put("/:id", protect, adminOnly, updateContact);
router.delete("/:id", protect, adminOnly, deleteContact);

export default router;
