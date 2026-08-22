// backend/src/sockets/socket.js
//
// ⚠️ Socket.IO nécessite une connexion persistante, ce que les fonctions
// serverless de Vercel ne permettent pas. Ce module n'est donc utilisé
// qu'en développement local via `npm run dev` (backend/src/config/server.js).
// En production sur Vercel, le frontend bascule automatiquement sur un
// rafraîchissement REST périodique (voir frontend/src/services/chat.service.js).
import { Server } from "socket.io";
import * as messaging from "../modules/messaging/messaging.service.js";

export const initSocket = (server) => {
  const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  const onlineUsers = new Map();

  io.on("connection", (socket) => {
    socket.on("register", (userId) => {
      if (userId) {
        onlineUsers.set(userId, socket.id);
        socket.userId = userId;
        io.emit("userOnline", userId);
      }
    });

    socket.on("sendMessage", async (msg) => {
      try {
        const saved = await messaging.saveMessage({
          sender: msg.sender,
          senderName: msg.senderName,
          receiver: msg.receiver,
          content: msg.content,
          type: msg.type || "text",
        });

        if (msg.receiver === "all") {
          io.emit("receiveMessage", saved);
        } else {
          const receiverSocketId = onlineUsers.get(msg.receiver);
          if (receiverSocketId) io.to(receiverSocketId).emit("receiveMessage", saved);
          const senderSocketId = onlineUsers.get(msg.sender);
          if (senderSocketId) io.to(senderSocketId).emit("messageSent", saved);
        }
      } catch (error) {
        socket.emit("error", { message: "Erreur lors de l'envoi du message" });
      }
    });

    socket.on("editMessage", async (data) => {
      try {
        const updated = await messaging.updateMessage(data.messageId, data.userId, data.content);
        broadcastToPair(io, onlineUsers, updated, "messageEdited");
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    socket.on("deleteMessage", async (data) => {
      try {
        const deleted = await messaging.deleteMessage(data.messageId, data.userId);
        broadcastToPair(io, onlineUsers, deleted, "messageDeleted", { messageId: data.messageId });
      } catch (error) {
        socket.emit("error", { message: error.message });
      }
    });

    socket.on("typing", (data) => {
      const receiverSocketId = onlineUsers.get(data.receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("userTyping", { userId: socket.userId, isTyping: data.isTyping });
      }
    });

    socket.on("disconnect", () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit("userOffline", socket.userId);
      }
    });
  });

  return io;
};

function broadcastToPair(io, onlineUsers, message, event, payload) {
  const data = payload || message;
  if (message.isBroadcast) {
    io.emit(event, data);
    return;
  }
  const receiverSocketId = onlineUsers.get(message.receiverId);
  if (receiverSocketId) io.to(receiverSocketId).emit(event, data);
  const senderSocketId = onlineUsers.get(message.senderId);
  if (senderSocketId) io.to(senderSocketId).emit(event, data);
}
