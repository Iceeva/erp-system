import { io } from "socket.io-client";
import { API_ORIGIN } from "../services/api";

let socket = null;

if (import.meta.env.DEV) {
  socket = io(API_ORIGIN, {
    transports: ["websocket", "polling"],
    reconnectionAttempts: 5,
    autoConnect: true,
  });

  socket.on("connect", () => {
    console.log("🟢 Socket.IO connecté :", socket.id);
  });

  socket.on("connect_error", (error) => {
    console.error("🔴 Socket.IO :", error.message);
  });
}

export default socket;