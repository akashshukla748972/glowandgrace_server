import { Server } from "socket.io";
import { Server as HttpServer } from "node:http";

let io: Server | null = null;

export const initSockets = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: "*", // Adjust for production domains
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`Socket client connected: ${socket.id}`);

    // Join admin channel
    socket.on("join:admin", () => {
      socket.join("admin-room");
      console.log(`Socket ${socket.id} joined admin-room`);
    });

    // Join user channel
    socket.on("join:user", (userId: string) => {
      socket.join(`user-${userId}`);
      console.log(`Socket ${socket.id} joined user-${userId} room`);
    });

    // Broadcast current slot lock intent
    socket.on("slot:lock-intent", (data: { date: string; slot: string }) => {
      socket.broadcast.emit("slot:locked", data);
    });

    socket.on("disconnect", () => {
      console.log(`Socket client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getIo = (): Server => {
  if (!io) {
    throw new Error("Socket.io is not initialized yet!");
  }
  return io;
};

// Helper to notify admins in real-time
export const notifyAdmins = (event: string, data: any) => {
  if (io) {
    io.to("admin-room").emit(event, data);
  }
};

// Helper to notify customer in real-time
export const notifyUser = (userId: string, event: string, data: any) => {
  if (io) {
    io.to(`user-${userId}`).emit(event, data);
  }
};
