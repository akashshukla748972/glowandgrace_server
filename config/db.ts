import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const connString = process.env.MONGODB_URI || "mongodb://localhost:27017/glowANDgrace";
    const conn = await mongoose.connect(connString);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error: any) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};
