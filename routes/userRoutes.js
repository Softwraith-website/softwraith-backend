import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { getProfile, updateProfile, uploadAvatar } from "../controllers/userController.js";

const router = express.Router();

router.use(protect);

router.get("/me", getProfile);
router.put("/me", updateProfile);
router.post("/me/avatar", uploadAvatar);

export default router;
