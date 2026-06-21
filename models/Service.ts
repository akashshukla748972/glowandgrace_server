import mongoose, { Schema } from "mongoose";

const ServiceSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    category: {
      type: String,
      enum: ["Hair Services", "Skin Care", "Makeup", "Other Services"],
      required: true,
    },
    price: { type: Number, required: true },
    duration: { type: Number, required: true }, // in minutes
    description: { type: String, default: "" },
    image: { type: String, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Service = mongoose.model("Service", ServiceSchema);
