// backend/src/sockets/socket.js
import { Server } from "socket.io";
import { readJSON, writeJSON } from "../utils/fileHandler.js";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

const messagesPath = "src/database/messages.json";

// S'assurer que le fichier existe
if (!fs.existsSync(messagesPath)) {
  fs.writeFileSync(messagesPath, "[]", "utf8");
}

/**
 * Sauvegarder un message dans la base JSON
 */
const saveMessage = (message) => {
  const messages = readJSON(messagesPath);
  
  const newMessage = {
    id: uuidv4(),
    sender: message.sender,
    senderName: message.senderName || "Utilisateur",
    receiver: message.receiver,
    content: message.content,
    type: message.type || "text",
    fileUrl: message.fileUrl || null,
    fileName: message.fileName || null,
    fileSize: message.fileSize || null,
    edited: false,
    deleted: false,
    timestamp: message.timestamp || new Date().toISOString(),
    readBy: [message.sender]
  };
  
  messages.push(newMessage);
  writeJSON(messagesPath, messages);
  
  return newMessage;
};

/**
 * Mettre à jour un message
 */
const updateMessage = (messageId, userId, content) => {
  const messages = readJSON(messagesPath);
  const message = messages.find(m => m.id === messageId);
  
  if (!message) throw new Error("Message non trouvé");
  if (message.sender !== userId) throw new Error("Non autorisé");
  
  message.content = content;
  message.edited = true;
  message.editedAt = new Date().toISOString();
  
  writeJSON(messagesPath, messages);
  return message;
};

/**
 * Supprimer un message (soft delete)
 */
const deleteMessage = (messageId, userId) => {
  const messages = readJSON(messagesPath);
  const message = messages.find(m => m.id === messageId);
  
  if (!message) throw new Error("Message non trouvé");
  if (message.sender !== userId) throw new Error("Non autorisé");
  
  message.deleted = true;
  message.deletedAt = new Date().toISOString();
  
  writeJSON(messagesPath, messages);
  return message;
};

export const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Map des utilisateurs connectés
  const onlineUsers = new Map();

  io.on("connection", (socket) => {
    console.log(`🔌 Nouvelle connexion: ${socket.id}`);

    // Enregistrer l'utilisateur
    socket.on("register", (userId) => {
      if (userId) {
        onlineUsers.set(userId, socket.id);
        socket.userId = userId;
        io.emit("userOnline", userId);
        console.log(`✅ Utilisateur connecté: ${userId} (${onlineUsers.size} en ligne)`);
      }
    });

    // Envoyer un message
    socket.on("sendMessage", (msg) => {
      try {
        console.log(`💬 Message reçu: ${msg.sender} → ${msg.receiver}: "${msg.content?.substring(0, 50)}"`);
        
        // Sauvegarder dans la base
        const savedMessage = saveMessage({
          sender: msg.sender,
          senderName: msg.senderName,
          receiver: msg.receiver,
          content: msg.content,
          type: msg.type || "text",
          timestamp: msg.timestamp || new Date().toISOString()
        });

        console.log(`✅ Message sauvegardé: ${savedMessage.id}`);

        if (msg.receiver === "all") {
          // Message de groupe - envoyer à tous
          io.emit("receiveMessage", savedMessage);
          console.log(`📢 Message groupe envoyé à tous`);
        } else {
          // Message privé - envoyer au destinataire
          const receiverSocketId = onlineUsers.get(msg.receiver);
          if (receiverSocketId) {
            io.to(receiverSocketId).emit("receiveMessage", savedMessage);
            console.log(`📩 Message privé envoyé à ${msg.receiver}`);
          } else {
            console.log(`⚠️ Destinataire ${msg.receiver} non connecté`);
          }
          
          // Toujours renvoyer à l'expéditeur pour confirmation
          const senderSocketId = onlineUsers.get(msg.sender);
          if (senderSocketId) {
            io.to(senderSocketId).emit("messageSent", savedMessage);
            console.log(`✅ Confirmation envoyée à l'expéditeur`);
          }
        }
      } catch (error) {
        console.error("❌ Erreur envoi message:", error);
        socket.emit("error", { message: "Erreur lors de l'envoi du message" });
      }
    });

    // Modifier un message
    socket.on("editMessage", (data) => {
      try {
        console.log(`✏️ Modification message: ${data.messageId}`);
        const updated = updateMessage(data.messageId, data.userId, data.content);
        
        if (updated.receiver === "all") {
          io.emit("messageEdited", updated);
        } else {
          const receiverSocketId = onlineUsers.get(updated.receiver);
          if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageEdited", updated);
          }
          const senderSocketId = onlineUsers.get(updated.sender);
          if (senderSocketId) {
            io.to(senderSocketId).emit("messageEdited", updated);
          }
        }
      } catch (error) {
        console.error("❌ Erreur modification:", error);
        socket.emit("error", { message: error.message });
      }
    });

    // Supprimer un message
    socket.on("deleteMessage", (data) => {
      try {
        console.log(`🗑️ Suppression message: ${data.messageId}`);
        const deleted = deleteMessage(data.messageId, data.userId);
        
        if (deleted.receiver === "all") {
          io.emit("messageDeleted", { messageId: data.messageId });
        } else {
          const receiverSocketId = onlineUsers.get(deleted.receiver);
          if (receiverSocketId) {
            io.to(receiverSocketId).emit("messageDeleted", { messageId: data.messageId });
          }
          const senderSocketId = onlineUsers.get(deleted.sender);
          if (senderSocketId) {
            io.to(senderSocketId).emit("messageDeleted", { messageId: data.messageId });
          }
        }
      } catch (error) {
        console.error("❌ Erreur suppression:", error);
        socket.emit("error", { message: error.message });
      }
    });

    // Indicateur de frappe
    socket.on("typing", (data) => {
      const receiverSocketId = onlineUsers.get(data.receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("userTyping", {
          userId: socket.userId,
          isTyping: data.isTyping
        });
      }
    });

    // Déconnexion
    socket.on("disconnect", () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit("userOffline", socket.userId);
        console.log(`❌ Utilisateur déconnecté: ${socket.userId} (${onlineUsers.size} en ligne)`);
      }
    });
  });

  console.log("🔌 Serveur WebSocket initialisé");
  return io;
};