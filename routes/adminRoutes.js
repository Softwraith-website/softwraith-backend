import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";
import {
  changeRole,
  deleteUser,
  getActivity,
  getAllCourses,
  getStats,
  getUsers,
  getEnrollments,
  uploadFile,
  getAnalytics,
  toggleUserStatus,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, adminOnly); // all routes below require admin

router.get("/stats", getStats);
router.get("/activity", getActivity);
router.get("/users", getUsers);
router.put("/users/:id/role", changeRole);
router.put("/users/:id/status", toggleUserStatus);
router.delete("/users/:id", deleteUser);
router.get("/courses", getAllCourses);
router.get("/enrollments", getEnrollments);
router.post("/upload", uploadFile);
router.get("/analytics", getAnalytics);

export default router;
