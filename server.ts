import express from "express";
import { createServer } from "node:http";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import { initSockets } from "./sockets/index";
import authRoutes from "./routes/authRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import serviceRoutes from "./routes/serviceRoutes";

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const httpServer = createServer(app);

// Initialize Socket.io
initSockets(httpServer);

// Middleware
// Configure CORS: allow origins from env `CORS_ORIGIN` (comma-separated).
// If `CORS_ORIGIN` is not set, allow all origins for development.
const rawOrigins = process.env.CORS_ORIGIN || "";
const allowedOrigins = rawOrigins.split(",").map((s) => s.trim()).filter(Boolean);

const corsOptions = {
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (like curl, Postman, mobile apps)
    if (!origin) return callback(null, true);

    // If no allowed origins configured, allow all origins (dev fallback)
    if (allowedOrigins.length === 0 || allowedOrigins.includes("*")) return callback(null, true);

    if (allowedOrigins.includes(origin)) return callback(null, true);

    return callback(new Error("CORS policy: This origin is not allowed."));
  },
  credentials: true,
  optionsSuccessStatus: 200,
  exposedHeaders: ["Authorization"],
};

app.use(cors(corsOptions));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/services", serviceRoutes);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date() });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});
