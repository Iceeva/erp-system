// backend/src/modules/messaging/messaging.service.js
import { readJSON, writeJSON } from "../../utils/fileHandler.js";
import fs from "fs";

const messagesPath = "src/database/messages.json";

// Créer le fichier s'il n'existe pas
if (!fs.existsSync(messagesPath)) {
  fs.writeFileSync(messagesPath, "[]", "utf8");
  console.log("📁 Fichier messages.json créé");
}

/**
 * Récupérer les messages entre deux utilisateurs
 */
export const getMessages = (user1, user2) => {
  try {
    const messages = readJSON(messagesPath);
    
    if (user2 === "all") {
      return messages
        .filter(m => m.receiver === "all" && !m.deleted)
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    }
    
    return messages
      .filter(m => 
        !m.deleted &&
        ((m.sender === user1 && m.receiver === user2) ||
         (m.sender === user2 && m.receiver === user1))
      )
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  } catch (error) {
    console.error("❌ Erreur lecture messages:", error);
    return [];
  }
};