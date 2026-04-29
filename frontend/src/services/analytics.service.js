import API from "./api";

/**
 * Service d'analytics et rapports
 */
class AnalyticsService {
  /**
   * Récupérer les données du dashboard
   */
  async getDashboardData() {
    try {
      const response = await API.get("/analytics/dashboard");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement du dashboard");
    }
  }

  /**
   * Récupérer un rapport spécifique
   * @param {String} type - Type de rapport (financial, hr, stock, sales)
   * @param {Object} params - Paramètres (startDate, endDate)
   */
  async getReport(type, params = {}) {
    try {
      const response = await API.get(`/analytics/reports/${type}`, { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement du rapport");
    }
  }

  /**
   * Exporter un rapport
   * @param {String} type - Type de rapport
   * @param {String} format - Format d'export (excel, csv, pdf)
   */
  async exportReport(type, format = "excel") {
    try {
      const response = await API.get(`/analytics/reports/${type}/export`, {
        params: { format },
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `rapport_${type}_${new Date().toISOString().split('T')[0]}.${format === "excel" ? "xlsx" : format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'export");
    }
  }
}

const analyticsService = new AnalyticsService();
export default analyticsService;