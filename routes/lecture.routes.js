import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import adminMiddleware from "../middlewares/admin.middleware.js";
import {
  createLecture,
  getLecturesByCourse,
} from "../controllers/lecture.controller.js";

const router = express.Router();

// Public – get lectures of a course
router.get("/:courseId", getLecturesByCourse);

// Admin – create lecture
router.post("/", authMiddleware, adminMiddleware, createLecture);

export default router;
