import express from "express";
import {
  addLecture,
  deleteLecture,
  getLectures,
  updateLecture,
} from "../controllers/lectureController.js";

import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";

const router = express.Router();

// GET lectures by course
router.get("/:courseId", protect, getLectures);

// ADMIN add lecture
router.post("/", protect, adminOnly, addLecture);
router.put("/:id", protect, adminOnly, updateLecture);
router.delete("/:id", protect, adminOnly, deleteLecture);

export default router;
