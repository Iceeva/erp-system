import API from "./api";
import { io } from "socket.io-client";
import { API_ORIGIN } from "./api";

/**
 * Service de notifications
 * Gère les notifications en temps réel via WebSocket et l'API REST
 */
class NotificationService {
  constructor() {
    this.socket = null;
    this.listeners = [];
    this.unreadCount = 0;
  }

  /**
   * Initialiser la connexion WebSocket
   * @param {String} userId - ID de l'utilisateur
   */
  connect(userId) {
    if (!userId) return;

    const wsUrl = import.meta.env.VITE_WS_URL || API_ORIGIN || undefined;
    
    this.socket = io(wsUrl, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    // Filet de sécurité compatible Vercel : si le WebSocket est indisponible
    // (fonctions serverless), on repasse en rafraîchissement REST périodique.
    this._pollTimer = setInterval(async () => {
      if (this.socket?.connected) return;
      try {
        const notifications = await this.getNotifications();
        const unread = notifications.filter((n) => !n.read);
        if (unread.length > this.unreadCount) {
          this.unreadCount = unread.length;
          unread.slice(0, 1).forEach((n) => this.notifyListeners(n));
        }
      } catch (e) {
        // silencieux
      }
    }, 15000);

    this.socket.on("connect", () => {
      console.log("🔔 Connecté aux notifications");
      this.socket.emit("register", userId);
    });

    this.socket.on("notification", (notification) => {
      this.unreadCount++;
      this.notifyListeners(notification);
    });

    this.socket.on("disconnect", () => {
      console.log("🔕 Déconnecté des notifications");
    });

    this.socket.on("reconnect", () => {
      console.log("🔔 Reconnexion aux notifications");
      this.socket.emit("register", userId);
    });
  }

  /**
   * Déconnecter le WebSocket
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    if (this._pollTimer) {
      clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
  }

  /**
   * Ajouter un écouteur
   * @param {Function} callback - Fonction appelée à chaque notification
   */
  onNotification(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  /**
   * Notifier tous les écouteurs
   */
  notifyListeners(notification) {
    this.listeners.forEach(callback => {
      try {
        callback(notification);
      } catch (error) {
        console.error("Erreur dans un écouteur de notification:", error);
      }
    });
  }

  /**
   * Récupérer les notifications via API REST
   */
  async getNotifications() {
    try {
      const response = await API.get("/notifications");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des notifications");
    }
  }

  /**
   * Marquer une notification comme lue
   * @param {String} id - ID de la notification
   */
  async markAsRead(id) {
    try {
      const response = await API.patch(`/notifications/${id}/read`);
      if (this.unreadCount > 0) this.unreadCount--;
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du marquage");
    }
  }

  /**
   * Marquer toutes les notifications comme lues
   */
  async markAllAsRead() {
    try {
      await API.patch("/notifications/read-all");
      this.unreadCount = 0;
      return true;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du marquage");
    }
  }

  /**
   * Supprimer une notification
   * @param {String} id - ID de la notification
   */
  async deleteNotification(id) {
    try {
      const response = await API.delete(`/notifications/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  /**
   * Obtenir le nombre de notifications non lues
   */
  getUnreadCount() {
    return this.unreadCount;
  }

  /**
   * Envoyer une notification (admin seulement)
   */
  async sendNotification(userId, notification) {
    try {
      const response = await API.post("/notifications", {
        userId,
        ...notification
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'envoi");
    }
  }
}

const notificationService = new NotificationService();
export default notificationService;