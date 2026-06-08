import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";
import {
  createOrder,
  verifyPayment,
  getMyPayments,
  getAllPayments,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create-order/:courseId", protect, createOrder);
router.post("/verify", protect, verifyPayment);
router.get("/my", protect, getMyPayments);
router.get("/admin/all", protect, adminOnly, getAllPayments);

export default router;
