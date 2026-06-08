import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  generateCertificate,
  getMyCertificates,
  downloadCertificate,
  verifyCertificate,
} from "../controllers/certificate.controller.js";

const router = express.Router();

router.post("/generate/:enrollmentId", protect, generateCertificate);
router.get("/my", protect, getMyCertificates);
router.get("/download/:id", protect, downloadCertificate);
router.get("/verify/:certificateNumber", verifyCertificate);

export default router;
