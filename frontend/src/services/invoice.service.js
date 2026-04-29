import API from "./api";

/**
 * Service de facturation
 * Gère la création, modification et suivi des factures
 */
class InvoiceService {
  /**
   * Récupérer toutes les factures avec filtres
   * @param {Object} params - Paramètres de filtrage
   */
  async getInvoices(params = {}) {
    try {
      const response = await API.get("/invoices", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des factures");
    }
  }

  /**
   * Récupérer une facture par son ID
   * @param {String} id - ID de la facture
   */
  async getInvoiceById(id) {
    try {
      const response = await API.get(`/invoices/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Facture non trouvée");
    }
  }

  /**
   * Créer une nouvelle facture
   * @param {Object} data - Données de la facture
   */
  async createInvoice(data) {
    try {
      // Calculer les totaux côté client pour validation
      const subtotal = data.items.reduce((sum, item) => 
        sum + (item.quantity * item.price), 0);
      const tax = subtotal * 0.18; // TVA 18%
      const total = subtotal + tax;

      const invoiceData = {
        ...data,
        subtotal,
        tax,
        total,
        status: data.status || "pending",
        createdAt: new Date().toISOString()
      };

      const response = await API.post("/invoices", invoiceData);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la création de la facture");
    }
  }

  /**
   * Mettre à jour une facture
   * @param {String} id - ID de la facture
   * @param {Object} data - Données à mettre à jour
   */
  async updateInvoice(id, data) {
    try {
      // Recalculer les totaux si les articles sont modifiés
      if (data.items) {
        data.subtotal = data.items.reduce((sum, item) => 
          sum + (item.quantity * item.price), 0);
        data.tax = data.subtotal * 0.18;
        data.total = data.subtotal + data.tax;
      }

      const response = await API.patch(`/invoices/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la mise à jour");
    }
  }

  /**
   * Mettre à jour le statut d'une facture
   * @param {String} id - ID de la facture
   * @param {String} status - Nouveau statut
   */
  async updateInvoiceStatus(id, status) {
    try {
      const response = await API.patch(`/invoices/${id}`, { status });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du changement de statut");
    }
  }

  /**
   * Supprimer une facture
   * @param {String} id - ID de la facture
   */
  async deleteInvoice(id) {
    try {
      const response = await API.delete(`/invoices/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  /**
   * Dupliquer une facture
   * @param {String} id - ID de la facture à dupliquer
   */
  async duplicateInvoice(id) {
    try {
      const original = await this.getInvoiceById(id);
      
      // Créer une copie sans l'ID et le numéro
      const { id: _, number: __, createdAt, ...copyData } = original;
      
      return await this.createInvoice({
        ...copyData,
        status: "draft"
      });
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la duplication");
    }
  }

  /**
   * Générer et télécharger le PDF d'une facture
   * @param {String} id - ID de la facture
   */
  async downloadInvoicePDF(id) {
    try {
      const invoice = await this.getInvoiceById(id);
      
      const response = await API.get(`/invoices/${id}/pdf`, {
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `Facture_${invoice.number || id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du téléchargement du PDF");
    }
  }

  /**
   * Récupérer les statistiques des factures
   */
  async getInvoiceStats() {
    try {
      const response = await API.get("/invoices/stats");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des statistiques");
    }
  }

  /**
   * Récupérer l'historique des paiements
   * @param {String} invoiceId - ID de la facture
   */
  async getPaymentHistory(invoiceId) {
    try {
      const response = await API.get(`/invoices/${invoiceId}/payments`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement de l'historique");
    }
  }

  /**
   * Enregistrer un paiement
   * @param {String} invoiceId - ID de la facture
   * @param {Object} paymentData - Données du paiement
   */
  async recordPayment(invoiceId, paymentData) {
    try {
      const response = await API.post(`/invoices/${invoiceId}/payments`, paymentData);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'enregistrement du paiement");
    }
  }
}

const invoiceService = new InvoiceService();
export default invoiceService;

// Exports nommés pour la compatibilité
export const createInvoice = (data) => API.post("/invoices", data);
export const getInvoices = () => API.get("/invoices");
export const updateInvoiceStatus = (id, status) => API.patch(`/invoices/${id}`, { status });