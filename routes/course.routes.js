import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import {
  createCourse,
  getCourses,
} from "../controllers/course.controller.js";

const router = express.Router();

// Public – get all courses
router.get("/", getCourses);

// Admin only – create course
router.post("/", authMiddleware, adminMiddleware, createCourse);

export default router;
