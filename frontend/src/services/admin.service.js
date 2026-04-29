import API from "./api";

/**
 * Service d'administration
 * Gère les utilisateurs, logs, paramètres et sauvegardes
 */
class AdminService {
  // ==================== UTILISATEURS ====================

  /**
   * Récupérer tous les utilisateurs
   * @param {Object} params - Paramètres de filtrage
   */
  async getUsers(params = {}) {
    try {
      const response = await API.get("/users", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des utilisateurs");
    }
  }

  /**
   * Créer un utilisateur
   * @param {Object} data - Données de l'utilisateur
   */
  async createUser(data) {
    try {
      const userData = {
        email: data.email.trim().toLowerCase(),
        password: data.password || "Passer@123",
        firstName: data.firstName || "Nouveau",
        lastName: data.lastName || "Utilisateur",
        role: data.role || "employe",
        phone: data.phone || "",
        department: data.department || "",
        position: data.position || ""
      };

      const response = await API.post("/users", userData);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la création de l'utilisateur");
    }
  }

  /**
   * Mettre à jour un utilisateur
   * @param {String} id - ID de l'utilisateur
   * @param {Object} data - Données à mettre à jour
   */
  async updateUser(id, data) {
    try {
      const response = await API.patch(`/users/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la mise à jour");
    }
  }

  /**
   * Supprimer un utilisateur
   * @param {String} id - ID de l'utilisateur
   */
  async deleteUser(id) {
    try {
      const response = await API.delete(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  /**
   * Activer/Désactiver un utilisateur
   * @param {String} id - ID de l'utilisateur
   */
  async toggleUserActive(id) {
    try {
      const response = await API.patch(`/users/${id}/toggle-active`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du changement de statut");
    }
  }

  /**
   * Réinitialiser le mot de passe d'un utilisateur (admin)
   * @param {String} id - ID de l'utilisateur
   * @param {String} newPassword - Nouveau mot de passe
   */
  async adminResetPassword(id, newPassword) {
    try {
      const response = await API.patch(`/users/${id}/admin-reset-password`, {
        newPassword
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la réinitialisation");
    }
  }

  /**
   * Récupérer les utilisateurs par rôle
   * @param {String} role - Rôle à filtrer
   */
  async getUsersByRole(role) {
    try {
      const response = await API.get(`/users/role/${role}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement");
    }
  }

  // ==================== STATISTIQUES ====================

  /**
   * Récupérer les statistiques du dashboard admin
   */
  async getAdminStats() {
    try {
      const response = await API.get("/admin/stats");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des statistiques");
    }
  }

  /**
   * Récupérer les statistiques globales
   */
  async getGlobalStats() {
    try {
      const response = await API.get("/admin/global-stats");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des statistiques");
    }
  }

  // ==================== LOGS ====================

  /**
   * Récupérer les logs d'activité
   * @param {Object} params - Paramètres de filtrage
   */
  async getLogs(params = {}) {
    try {
      const response = await API.get("/admin/logs", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des logs");
    }
  }

  /**
   * Exporter les logs
   * @param {String} format - Format d'export (csv, json)
   */
  async exportLogs(format = "csv") {
    try {
      const response = await API.get(`/admin/logs/export?format=${format}`, {
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `logs_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'export des logs");
    }
  }

  // ==================== PARAMÈTRES ====================

  /**
   * Récupérer les paramètres système
   */
  async getSettings() {
    try {
      const response = await API.get("/admin/settings");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des paramètres");
    }
  }

  /**
   * Mettre à jour les paramètres
   * @param {Object} data - Paramètres à mettre à jour
   */
  async updateSettings(data) {
    try {
      const response = await API.patch("/admin/settings", data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la sauvegarde des paramètres");
    }
  }

  // ==================== SAUVEGARDE ====================

  /**
   * Créer une sauvegarde
   */
  async createBackup() {
    try {
      const response = await API.post("/admin/backup");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la sauvegarde");
    }
  }

  /**
   * Récupérer la liste des sauvegardes
   */
  async getBackups() {
    try {
      const response = await API.get("/admin/backups");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des sauvegardes");
    }
  }

  /**
   * Restaurer une sauvegarde
   * @param {String} backupId - ID de la sauvegarde
   */
  async restoreBackup(backupId) {
    try {
      const response = await API.post(`/admin/backups/${backupId}/restore`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la restauration");
    }
  }

  // ==================== NOTIFICATIONS ====================

  /**
   * Envoyer une notification à un utilisateur
   * @param {String} userId - ID de l'utilisateur
   * @param {Object} notification - Données de la notification
   */
  async sendNotification(userId, notification) {
    try {
      const response = await API.post("/admin/notifications", {
        userId,
        ...notification
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'envoi de la notification");
    }
  }

  /**
   * Envoyer une notification à tous les utilisateurs
   * @param {Object} notification - Données de la notification
   */
  async broadcastNotification(notification) {
    try {
      const response = await API.post("/admin/notifications/broadcast", notification);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'envoi de la notification");
    }
  }
}

const adminService = new AdminService();
export default adminService;