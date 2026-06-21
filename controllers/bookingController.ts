import { Response } from "express";
import Razorpay from "razorpay";
import crypto from "node:crypto";
import { Booking } from "../models/Booking";
import { Payment } from "../models/Payment";
import { Service } from "../models/Service";
import { User } from "../models/User";
import { AuthenticatedRequest } from "../middleware/auth";
import { notifyAdmins, notifyUser } from "../sockets/index";

const razorpayKeyId = process.env.RAZORPAY_KEY_ID || "rzp_test_mock_key_id";
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || "rzp_test_mock_secret";

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: razorpayKeyId,
  key_secret: razorpayKeySecret,
});

export const createBooking = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { serviceId, staffId, date, timeSlot, notes } = req.body;
    const customerId = req.user?.id;

    if (!customerId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    // Check if slot is already confirmed
    const slotTaken = await Booking.findOne({
      date,
      timeSlot,
      status: "confirmed",
    });

    if (slotTaken) {
      res.status(400).json({ success: false, message: "This slot is already booked." });
      return;
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      res.status(404).json({ success: false, message: "Service not found." });
      return;
    }

    // Create a pending booking
    const booking = await Booking.create({
      customerId,
      serviceId,
      staffId: staffId || null,
      date,
      timeSlot,
      notes: notes || "",
      bookingFee: 150, // upfront payment requirement
      status: "pending",
    });

    // Create Razorpay Order
    const options = {
      amount: 150 * 100, // Amount in paise (₹150)
      currency: "INR",
      receipt: booking._id.toString(),
    };

    const order = await razorpay.orders.create(options);

    // Record the payment order in database
    const payment = await Payment.create({
      bookingId: booking._id,
      customerId,
      razorpayOrderId: order.id,
      amount: 150,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      booking,
      payment,
      razorpayOrder: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyPayment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const payment = await Payment.findOne({ razorpayOrderId });
    if (!payment) {
      res.status(404).json({ success: false, message: "Payment transaction not found." });
      return;
    }

    // Validate signatures
    const signPayload = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac("sha256", razorpayKeySecret)
      .update(signPayload)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      payment.status = "failed";
      await payment.save();
      res.status(400).json({ success: false, message: "Payment verification failed" });
      return;
    }

    // Update payment
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.status = "successful";
    await payment.save();

    // Confirm booking
    const booking = await Booking.findById(payment.bookingId).populate("customerId serviceId");
    if (!booking) {
      res.status(404).json({ success: false, message: "Booking not found." });
      return;
    }

    booking.status = "confirmed";
    booking.paymentId = payment._id;
    await booking.save();

    // Reward Loyalty Points (+50 points per confirmed booking)
    const customer = await User.findById(booking.customerId._id);
    if (customer) {
      customer.loyaltyPoints += 50;
      await customer.save();
    }

    // Emit Real-time notifications
    notifyAdmins("booking:created", {
      message: `New booking confirmed by ${customer?.name || "Customer"}`,
      booking,
    });

    notifyUser(booking.customerId._id.toString(), "booking:status-updated", {
      message: "Your booking has been confirmed!",
      booking,
    });

    res.status(200).json({
      success: true,
      message: "Payment verified & booking confirmed!",
      booking,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyBookings = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const customerId = req.user?.id;
    const bookings = await Booking.find({ customerId })
      .populate("serviceId", "name price category image")
      .populate("staffId", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, bookings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBookings = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const bookings = await Booking.find()
      .populate("customerId", "name email phone")
      .populate("serviceId", "name price duration category")
      .populate("staffId", "name email phone")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, bookings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBookingStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      res.status(404).json({ success: false, message: "Booking not found." });
      return;
    }

    booking.status = status;
    await booking.save();

    notifyUser(booking.customerId.toString(), "booking:status-updated", {
      message: `Your booking status is now: ${status}`,
      booking,
    });

    res.status(200).json({ success: true, booking });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
