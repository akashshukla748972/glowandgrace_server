"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notifyUser = exports.notifyAdmins = exports.getIo = exports.initSockets = void 0;
const socket_io_1 = require("socket.io");
let io = null;
const initSockets = (server) => {
    io = new socket_io_1.Server(server, {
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
        socket.on("join:user", (userId) => {
            socket.join(`user-${userId}`);
            console.log(`Socket ${socket.id} joined user-${userId} room`);
        });
        // Broadcast current slot lock intent
        socket.on("slot:lock-intent", (data) => {
            socket.broadcast.emit("slot:locked", data);
        });
        socket.on("disconnect", () => {
            console.log(`Socket client disconnected: ${socket.id}`);
        });
    });
    return io;
};
exports.initSockets = initSockets;
const getIo = () => {
    if (!io) {
        throw new Error("Socket.io is not initialized yet!");
    }
    return io;
};
exports.getIo = getIo;
// Helper to notify admins in real-time
const notifyAdmins = (event, data) => {
    if (io) {
        io.to("admin-room").emit(event, data);
    }
};
exports.notifyAdmins = notifyAdmins;
// Helper to notify customer in real-time
const notifyUser = (userId, event, data) => {
    if (io) {
        io.to(`user-${userId}`).emit(event, data);
    }
};
exports.notifyUser = notifyUser;
