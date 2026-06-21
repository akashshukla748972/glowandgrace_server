"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bookingController_1 = require("../controllers/bookingController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.protect);
router.post("/", bookingController_1.createBooking);
router.post("/verify", bookingController_1.verifyPayment);
router.get("/my", bookingController_1.getMyBookings);
// Admin-only actions
router.get("/", (0, auth_1.restrictTo)("admin", "superadmin"), bookingController_1.getBookings);
router.patch("/:id/status", (0, auth_1.restrictTo)("admin", "superadmin"), bookingController_1.updateBookingStatus);
exports.default = router;
