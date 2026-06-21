import mongoose, { Schema } from "mongoose";

const ReviewSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
    photos: [{ type: String }],
    isApproved: { type: Boolean, default: false }, // Requires admin approval
  },
  { timestamps: true }
);

export const Review = mongoose.model("Review", ReviewSchema);
