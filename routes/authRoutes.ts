import { Router } from "express";
import { register, login, getProfile, verifyOtp } from "../controllers/authController";
import { protect } from "../middleware/auth";

const router = Router();

router.post("/register", register);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.get("/profile", protect, getProfile);

export default router;
