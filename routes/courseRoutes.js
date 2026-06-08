import express from "express";
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/courseController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";
import { validate } from "../middlewares/validate.js";

const router = express.Router();

const courseSchema = {
  title: { required: true, label: "Title" },
  description: { required: true, label: "Description" },
  price: { isNumber: true, min: 0, label: "Price" }
};

// PUBLIC
router.get("/", getCourses);
router.get("/:id", getCourseById);

// ADMIN
router.post("/", protect, adminOnly, validate(courseSchema), createCourse);
router.put("/:id", protect, adminOnly, validate(courseSchema), updateCourse);
router.delete("/:id", protect, adminOnly, deleteCourse);

export default router;

