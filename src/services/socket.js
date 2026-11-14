import { io } from "socket.io-client";

let socket = null;

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
    : import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, "")
    : "http://localhost:5000");

/**
 * Connects to the Socket.io server and joins the Super Admin room.
 */
export function connectSuperAdminSocket() {
  if (socket && socket.connected) {
    socket.emit("join_super_admin");
    return socket;
  }

  socket = io(SOCKET_URL, {
    transports: ["websocket", "polling"],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
  });

  socket.on("connect", () => {
    socket.emit("join_super_admin");
  });

  return socket;
}

/**
 * Registers or updates a listener for real-time notifications.
 */
export function onNewNotification(callback) {
  if (!socket) {
    connectSuperAdminSocket();
  }
  socket.off("notification:new", callback);
  socket.on("notification:new", callback);
}

/**
 * Disconnects socket.
 */
export function disconnectSuperAdminSocket() {
  if (socket) {
    socket.emit("leave_super_admin");
    socket.disconnect();
    socket = null;
  }
}
