import express from "express";
import { createCourse, getCourses } from "../controllers/course.controller.js";
import { protect, adminOnly } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getCourses);
router.post("/", protect, adminOnly, createCourse);

export default router;
