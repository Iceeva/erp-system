import API from "./api";

/**
 * Service de calendrier
 * Gère les rendez-vous et événements
 */
class CalendarService {
  /**
   * Récupérer les rendez-vous pour une période
   * @param {Object} params - { month, year, view }
   */
  async getAppointments(params = {}) {
    try {
      const response = await API.get("/appointments", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des rendez-vous");
    }
  }

  /**
   * Récupérer les rendez-vous d'un jour spécifique
   * @param {String} date - Date au format YYYY-MM-DD
   */
  async getAppointmentsByDay(date) {
    try {
      const response = await API.get(`/appointments?date=${date}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des rendez-vous");
    }
  }

  /**
   * Récupérer un rendez-vous par ID
   */
  async getAppointmentById(id) {
    try {
      const response = await API.get(`/appointments/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Rendez-vous non trouvé");
    }
  }

  /**
   * Créer un rendez-vous
   */
  async createAppointment(data) {
    try {
      const appointment = {
        ...data,
        reminder: data.reminder || 30, // Rappel 30min avant par défaut
        status: "scheduled"
      };
      const response = await API.post("/appointments", appointment);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la création");
    }
  }

  /**
   * Mettre à jour un rendez-vous
   */
  async updateAppointment(id, data) {
    try {
      const response = await API.patch(`/appointments/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la mise à jour");
    }
  }

  /**
   * Supprimer un rendez-vous
   */
  async deleteAppointment(id) {
    try {
      const response = await API.delete(`/appointments/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  /**
   * Récupérer les rendez-vous à venir
   */
  async getUpcomingAppointments() {
    try {
      const response = await API.get("/appointments/upcoming");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement");
    }
  }
}

const calendarService = new CalendarService();
export default calendarService;