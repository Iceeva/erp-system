import API from "./api";
import { io } from "socket.io-client";

/**
 * Service de messagerie
 * Gère les messages en temps réel via WebSocket
 */
class ChatService {
  constructor() {
    this.socket = null;
    this.messageListeners = [];
    this.typingListeners = [];
    this.onlineListeners = [];
    this.contacts = [];
  }

  /**
   * Initialiser la connexion WebSocket
   * @param {String} userId - ID de l'utilisateur
   */
  connect(userId) {
    if (!userId || this.socket) return;

    if (import.meta.env.PROD) {
      console.warn(
        "Socket.IO désactivé en production : backend déployé sur Vercel.",
      );
      return;
    }

    const wsUrl = import.meta.env.VITE_WS_URL || "http://localhost:5000";

    this.socket = io(wsUrl, {
      transports: ["websocket", "polling"],
    });

    this.socket.on("connect", () => {
      console.log("💬 Connecté au chat");
      this.socket.emit("register", userId);
      this.socket.emit("join", userId);
    });

    this.socket.on("receiveMessage", (message) => {
      this.notifyMessageListeners(message);
    });

    this.socket.on("messageSent", (message) => {
      this.notifyMessageListeners(message);
    });

    this.socket.on("userTyping", (data) => {
      this.notifyTypingListeners(data);
    });

    this.socket.on("userOnline", (userId) => {
      this.notifyOnlineListeners(userId, true);
    });

    this.socket.on("userOffline", (userId) => {
      this.notifyOnlineListeners(userId, false);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Envoyer un message
   */
  sendMessage(message) {
    if (!this.socket) return;

    this.socket.emit("sendMessage", {
      ...message,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * Indiquer que l'utilisateur est en train d'écrire
   */
  sendTyping(receiverId) {
    if (!this.socket) return;
    this.socket.emit("typing", { receiverId });
  }

  /**
   * Écouter les nouveaux messages
   */
  onMessage(callback) {
    this.messageListeners.push(callback);
    return () => {
      this.messageListeners = this.messageListeners.filter(
        (l) => l !== callback,
      );
    };
  }

  /**
   * Écouter les indicateurs de typing
   */
  onTyping(callback) {
    this.typingListeners.push(callback);
    return () => {
      this.typingListeners = this.typingListeners.filter((l) => l !== callback);
    };
  }

  /**
   * Écouter les changements de statut en ligne
   */
  onOnlineStatus(callback) {
    this.onlineListeners.push(callback);
    return () => {
      this.onlineListeners = this.onlineListeners.filter((l) => l !== callback);
    };
  }

  notifyMessageListeners(message) {
    this.messageListeners.forEach((cb) => cb(message));
  }

  notifyTypingListeners(data) {
    this.typingListeners.forEach((cb) => cb(data));
  }

  notifyOnlineListeners(userId, isOnline) {
    this.onlineListeners.forEach((cb) => cb(userId, isOnline));
  }

  /**
   * Récupérer l'historique des messages
   * @param {String} user1 - ID utilisateur 1
   * @param {String} user2 - ID utilisateur 2
   */
  async getMessages(user1, user2) {
    try {
      const response = await API.get(`/messages?user1=${user1}&user2=${user2}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.message || "Erreur lors du chargement des messages",
      );
    }
  }

  /**
   * Récupérer les contacts disponibles
   */
  async getContacts() {
    try {
      const response = await API.get("/users");
      this.contacts = response.data;
      return this.contacts;
    } catch (error) {
      throw new Error(
        error.message || "Erreur lors du chargement des contacts",
      );
    }
  }

  /**
   * Supprimer un message
   */
  async deleteMessage(messageId) {
    try {
      const response = await API.delete(`/messages/${messageId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }
}

const chatService = new ChatService();
export default chatService;
