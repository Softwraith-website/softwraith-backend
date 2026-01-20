import express from "express";
import { createCourse, getCourses } from "../controllers/course.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";


const router = express.Router();

router.get("/", getCourses);
router.post("/", protect, adminOnly, createCourse);
router.get("/", authMiddleware, adminMiddleware, handler);


export default router;
