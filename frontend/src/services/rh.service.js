import API from "./api";

/**
 * Service Ressources Humaines
 * Gère les employés, contrats, paie et présences
 */
class HRService {
  // ==================== EMPLOYÉS ====================
  
  /**
   * Récupérer tous les employés
   * @param {Object} params - Paramètres de filtrage
   */
  async getEmployees(params = {}) {
    try {
      const response = await API.get("/rh/employees", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des employés");
    }
  }

  /**
   * Récupérer un employé par ID
   * @param {String} id - ID de l'employé
   */
  async getEmployeeById(id) {
    try {
      const response = await API.get(`/rh/employees/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Employé non trouvé");
    }
  }

  /**
   * Créer un nouvel employé
   * @param {Object} data - Données de l'employé
   */
  async createEmployee(data) {
    try {
      const response = await API.post("/rh/employees", data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la création de l'employé");
    }
  }

  /**
   * Mettre à jour un employé
   * @param {String} id - ID de l'employé
   * @param {Object} data - Données à mettre à jour
   */
  async updateEmployee(id, data) {
    try {
      const response = await API.patch(`/rh/employees/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la mise à jour");
    }
  }

  /**
   * Supprimer un employé
   * @param {String} id - ID de l'employé
   */
  async deleteEmployee(id) {
    try {
      const response = await API.delete(`/rh/employees/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  // ==================== CONTRATS ====================

  /**
   * Récupérer tous les contrats
   * @param {Object} params - Paramètres de filtrage
   */
  async getContracts(params = {}) {
    try {
      const response = await API.get("/rh/contracts", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des contrats");
    }
  }

  /**
   * Récupérer les contrats d'un employé
   * @param {String} employeeId - ID de l'employé
   */
  async getEmployeeContracts(employeeId) {
    try {
      const response = await API.get(`/rh/contracts?employeeId=${employeeId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des contrats");
    }
  }

  /**
   * Créer un contrat
   * @param {Object} data - Données du contrat
   */
  async createContract(data) {
    try {
      const response = await API.post("/rh/contracts", data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la création du contrat");
    }
  }

  /**
   * Signer un contrat
   * @param {String} id - ID du contrat
   */
  async signContract(id) {
    try {
      const response = await API.patch(`/rh/contracts/${id}/sign`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la signature");
    }
  }

  /**
   * Télécharger un contrat en PDF
   * @param {String} id - ID du contrat
   */
  async downloadContract(id) {
    try {
      const response = await API.get(`/rh/contracts/${id}/pdf`, {
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `Contrat_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du téléchargement");
    }
  }

  // ==================== PAIE ====================

  /**
   * Récupérer les fiches de paie
   * @param {Object} params - Paramètres (période, employé)
   */
  async getPayrolls(params = {}) {
    try {
      const response = await API.get("/rh/payroll", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des fiches de paie");
    }
  }

  /**
   * Générer les fiches de paie pour une période
   * @param {String} period - Période (YYYY-MM)
   */
  async generatePayroll(period) {
    try {
      const response = await API.post("/rh/payroll/generate", { period });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la génération");
    }
  }

  /**
   * Télécharger une fiche de paie
   * @param {String} id - ID de la fiche de paie
   */
  async downloadPayroll(id) {
    try {
      const response = await API.get(`/rh/payroll/${id}/pdf`, {
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `Paie_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du téléchargement");
    }
  }

  // ==================== PRÉSENCES ====================

  /**
   * Récupérer les pointages
   * @param {Object} params - Paramètres de filtrage
   */
  async getAttendance(params = {}) {
    try {
      const response = await API.get("/rh/attendance", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des présences");
    }
  }

  /**
   * Pointer l'entrée
   * @param {String} employeeId - ID de l'employé
   */
  async checkIn(employeeId) {
    try {
      const response = await API.post("/rh/attendance/checkin", {
        employeeId,
        timestamp: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du pointage d'entrée");
    }
  }

  /**
   * Pointer la sortie
   * @param {String} employeeId - ID de l'employé
   */
  async checkOut(employeeId) {
    try {
      const response = await API.post("/rh/attendance/checkout", {
        employeeId,
        timestamp: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du pointage de sortie");
    }
  }

  /**
   * Récupérer les statistiques de présence
   */
  async getAttendanceStats() {
    try {
      const response = await API.get("/rh/attendance/stats");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des statistiques");
    }
  }
}

const hrService = new HRService();
export default hrService;

// Exports nommés pour la compatibilité
export const getEmployees = () => API.get("/rh/employees");
export const getContracts = () => API.get("/rh/contracts");
export const createContract = (data) => API.post("/rh/contracts", data);
export const signContract = (id) => API.patch(`/rh/contracts/${id}/sign`);