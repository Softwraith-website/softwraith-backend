import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";
import {
  createServiceRequest,
  deleteServiceRequest,
  getAllServices,
  getMyServices,
  updateServiceRequest,
} from "../controllers/serviceController.js";

const router = express.Router();

router.post("/", protect, createServiceRequest);
router.get("/my", protect, getMyServices);
router.get("/", protect, adminOnly, getAllServices);
router.put("/:id", protect, adminOnly, updateServiceRequest);
router.delete("/:id", protect, adminOnly, deleteServiceRequest);

export default router;
