import mongoose, { Schema } from "mongoose";

const BookingSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service", required: true },
    staffId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    date: { type: String, required: true }, // Format: YYYY-MM-DD
    timeSlot: { type: String, required: true }, // e.g. "09:00 AM"
    notes: { type: String, default: "" },
    bookingFee: { type: Number, default: 150 }, // Required upfront payment (₹150)
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment", default: null },
  },
  { timestamps: true }
);

export const Booking = mongoose.model("Booking", BookingSchema);
