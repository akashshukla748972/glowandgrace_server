import { Router } from "express";
import {
  createBooking,
  verifyPayment,
  getMyBookings,
  getBookings,
  updateBookingStatus,
} from "../controllers/bookingController";
import { protect, restrictTo } from "../middleware/auth";

const router = Router();

router.use(protect);

router.post("/", createBooking);
router.post("/verify", verifyPayment);
router.get("/my", getMyBookings);

// Admin-only actions
router.get("/", restrictTo("admin", "superadmin"), getBookings);
router.patch("/:id/status", restrictTo("admin", "superadmin"), updateBookingStatus);

export default router;
