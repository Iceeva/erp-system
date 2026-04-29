import API from "./api";

/**
 * Service de gestion de stock
 * Gère les produits, mouvements et alertes
 */
class StockService {
  /**
   * Récupérer tous les produits
   * @param {Object} params - Paramètres de filtrage
   */
  async getProducts(params = {}) {
    try {
      const response = await API.get("/stock", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement du stock");
    }
  }

  /**
   * Récupérer un produit par ID
   * @param {String} id - ID du produit
   */
  async getProductById(id) {
    try {
      const response = await API.get(`/stock/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Produit non trouvé");
    }
  }

  /**
   * Créer un nouveau produit
   * @param {Object} data - Données du produit
   */
  async createProduct(data) {
    try {
      const response = await API.post("/stock", {
        name: data.name,
        category: data.category,
        quantity: Number(data.quantity) || 0,
        minStock: Number(data.minStock) || 5,
        price: Number(data.price) || 0,
        unit: data.unit || "pièce",
        description: data.description || "",
        supplier: data.supplier || ""
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la création du produit");
    }
  }

  /**
   * Mettre à jour un produit
   * @param {String} id - ID du produit
   * @param {Object} data - Données à mettre à jour
   */
  async updateProduct(id, data) {
    try {
      const response = await API.patch(`/stock/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la mise à jour");
    }
  }

  /**
   * Supprimer un produit
   * @param {String} id - ID du produit
   */
  async deleteProduct(id) {
    try {
      const response = await API.delete(`/stock/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  /**
   * Mettre à jour le stock (entrée/sortie)
   * @param {String} id - ID du produit
   * @param {String} type - "IN" ou "OUT"
   * @param {Number} quantity - Quantité
   * @param {String} reason - Raison du mouvement
   */
  async updateStock(id, type, quantity, reason = "") {
    try {
      const response = await API.patch(`/stock/${id}`, {
        type,
        quantity: Number(quantity),
        reason
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du mouvement de stock");
    }
  }

  /**
   * Ajouter du stock (entrée)
   * @param {String} id - ID du produit
   * @param {Number} quantity - Quantité à ajouter
   * @param {String} reason - Raison
   */
  async addStock(id, quantity, reason = "Approvisionnement") {
    return this.updateStock(id, "IN", quantity, reason);
  }

  /**
   * Retirer du stock (sortie)
   * @param {String} id - ID du produit
   * @param {Number} quantity - Quantité à retirer
   * @param {String} reason - Raison
   */
  async removeStock(id, quantity, reason = "Utilisation") {
    return this.updateStock(id, "OUT", quantity, reason);
  }

  /**
   * Récupérer les produits en alerte (stock faible)
   */
  async getLowStockProducts() {
    try {
      const response = await API.get("/stock/alerts/low");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des alertes");
    }
  }

  /**
   * Récupérer les produits en rupture
   */
  async getOutOfStockProducts() {
    try {
      const response = await API.get("/stock/alerts/out");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des alertes");
    }
  }

  /**
   * Récupérer l'historique des mouvements
   * @param {String} productId - ID du produit
   */
  async getMovementHistory(productId) {
    try {
      const response = await API.get(`/stock/${productId}/movements`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement de l'historique");
    }
  }

  /**
   * Récupérer les statistiques du stock
   */
  async getStockStats() {
    try {
      const response = await API.get("/stock/stats");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des statistiques");
    }
  }

  /**
   * Récupérer la valeur totale du stock
   */
  async getStockValue() {
    try {
      const stats = await this.getStockStats();
      return stats?.totalValue || 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Rechercher des produits
   * @param {String} query - Termes de recherche
   */
  async searchProducts(query) {
    try {
      const response = await API.get("/stock", {
        params: { search: query }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la recherche");
    }
  }

  /**
   * Récupérer les catégories distinctes
   */
  async getCategories() {
    try {
      const response = await API.get("/stock/categories");
      return response.data;
    } catch (error) {
      return [];
    }
  }
}

const stockService = new StockService();
export default stockService;

// Exports nommés pour la compatibilité
export const createProduct = (data) => API.post("/stock", data);
export const getProducts = () => API.get("/stock");
export const updateStock = (id, data) => API.patch(`/stock/${id}`, data);
export const getLowStock = () => API.get("/stock/alerts/low");