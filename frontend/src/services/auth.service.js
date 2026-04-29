import API from "./api";

/**
 * Service d'authentification
 * Gère la connexion, déconnexion et gestion du profil utilisateur
 */
class AuthService {
  /**
   * Connexion utilisateur
   * @param {Object} credentials - { email, password }
   * @returns {Promise} - { user, token }
   */
  async login(credentials) {
    try {
      const response = await API.post("/auth/login", {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password
      });

      // Stocker le token et l'utilisateur
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        
        // Définir le token par défaut pour les futures requêtes
        API.defaults.headers.common["Authorization"] = `Bearer ${response.data.token}`;
      }

      return response.data;
    } catch (error) {
      throw new Error(error.message || "Échec de la connexion");
    }
  }

  /**
   * Déconnexion
   */
  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("rememberMe");
    delete API.defaults.headers.common["Authorization"];
  }

  /**
   * Vérifier si l'utilisateur est connecté
   */
  isAuthenticated() {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    return !!(token && user);
  }

  /**
   * Récupérer l'utilisateur courant
   */
  getCurrentUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  /**
   * Récupérer le token
   */
  getToken() {
    return localStorage.getItem("token");
  }

  /**
   * Vérifier le token actuel
   */
  async verifyToken() {
    try {
      const response = await API.get("/auth/verify");
      
      // Mettre à jour les données utilisateur
      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      this.logout();
      throw error;
    }
  }

  /**
   * Mettre à jour le profil utilisateur
   * @param {String} userId - ID de l'utilisateur
   * @param {Object} data - Données à mettre à jour
   */
  async updateProfile(userId, data) {
    try {
      const response = await API.patch(`/users/${userId}`, data);
      
      // Mettre à jour les données locales
      const user = this.getCurrentUser();
      if (user && user.id === userId) {
        localStorage.setItem("user", JSON.stringify(response.data));
      }
      
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Échec de la mise à jour du profil");
    }
  }

  /**
   * Changer le mot de passe
   * @param {String} oldPassword - Ancien mot de passe
   * @param {String} newPassword - Nouveau mot de passe
   */
  async changePassword(oldPassword, newPassword) {
    try {
      const response = await API.patch("/users/profile/change-password", {
        oldPassword,
        newPassword
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Échec du changement de mot de passe");
    }
  }

  /**
   * Upload de l'avatar
   * @param {String} userId - ID de l'utilisateur
   * @param {FormData} formData - Fichier image
   */
  async uploadAvatar(userId, formData) {
    try {
      const response = await API.post(`/users/${userId}/avatar`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Échec de l'upload de l'avatar");
    }
  }

  /**
   * Vérifier les permissions
   * @param {String} requiredRole - Rôle requis
   */
  hasPermission(requiredRole) {
    const user = this.getCurrentUser();
    if (!user) return false;

    // L'admin a tous les droits
    if (user.role === "admin") return true;

    // Vérifier le rôle spécifique
    return user.role === requiredRole;
  }

  /**
   * Vérifier si l'utilisateur a un des rôles spécifiés
   * @param {Array} roles - Liste des rôles autorisés
   */
  hasAnyRole(roles) {
    const user = this.getCurrentUser();
    if (!user) return false;

    if (user.role === "admin") return true;

    return roles.includes(user.role);
  }
}

// Exporter une instance unique
const authService = new AuthService();
export default authService;

// Exporter les méthodes nommées pour la compatibilité
export const loginAPI = (data) => API.post("/auth/login", data);
export const verifyTokenAPI = () => API.get("/auth/verify");
export const updateProfileAPI = (userId, data) => API.patch(`/users/${userId}`, data);
export const changePasswordAPI = (data) => API.patch("/users/profile/change-password", data);