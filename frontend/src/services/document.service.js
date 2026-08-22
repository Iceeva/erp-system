import API from "./api";

/**
 * Service de gestion documentaire
 * Gère l'upload, le téléchargement, la recherche et la gestion des documents
 */
class DocumentService {
  /**
   * Récupérer tous les documents avec filtres
   * @param {Object} params - Paramètres de filtrage
   */
  async getDocuments(params = {}) {
    try {
      const response = await API.get("/documents", { params });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des documents");
    }
  }

  /**
   * Récupérer un document par son ID
   * @param {String} id - ID du document
   */
  async getDocumentById(id) {
    try {
      const response = await API.get(`/documents/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement du document");
    }
  }

  /**
   * Uploader un ou plusieurs fichiers
   * @param {FormData} formData - Fichiers et métadonnées
   * @param {Function} onProgress - Callback de progression (0-100)
   */
  async uploadDocuments(formData, onProgress) {
    try {
      const response = await API.post("/documents/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            onProgress(percent);
          }
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'upload");
    }
  }

  /**
   * Upload d'un fichier unique
   * @param {FormData} formData - Fichier et métadonnées
   */
  async uploadSingleDocument(formData) {
    try {
      const response = await API.post("/documents", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'upload");
    }
  }

  /**
   * Mettre à jour les métadonnées d'un document
   * @param {String} id - ID du document
   * @param {Object} data - Données à mettre à jour
   */
  async updateDocument(id, data) {
    try {
      const response = await API.patch(`/documents/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la mise à jour");
    }
  }

  /**
   * Supprimer un document
   * @param {String} id - ID du document
   */
  async deleteDocument(id) {
    try {
      const response = await API.delete(`/documents/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression");
    }
  }

  /**
   * Télécharger un document
   * @param {String} id - ID du document
   * @param {String} filename - Nom du fichier à télécharger
   */
  async downloadDocument(id, filename) {
    try {
      const response = await API.get(`/documents/${id}/download`, {
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || `document_${id}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return true;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du téléchargement");
    }
  }

  /**
   * Prévisualiser un document
   * @param {String} filename - Nom du fichier
   * @returns {String} - URL de prévisualisation
   */
  getPreviewUrl(doc) {
    // doc.url est déjà une URL absolue (Vercel Blob) ou un chemin relatif
    // (/uploads/... en dev local sans Blob configuré).
    if (/^https?:\/\//i.test(doc?.url || "")) return doc.url;
    return `${API.defaults.baseURL.replace(/\/api$/, "")}${doc?.url || ""}`;
  }

  /**
   * Ajouter un tag à un document
   * @param {String} docId - ID du document
   * @param {String} tag - Tag à ajouter
   */
  async addTag(docId, tag) {
    try {
      const doc = await this.getDocumentById(docId);
      const tags = [...(doc.tags || []), tag];
      return await this.updateDocument(docId, { tags });
    } catch (error) {
      throw new Error(error.message || "Erreur lors de l'ajout du tag");
    }
  }

  /**
   * Supprimer un tag d'un document
   * @param {String} docId - ID du document
   * @param {String} tag - Tag à supprimer
   */
  async removeTag(docId, tag) {
    try {
      const doc = await this.getDocumentById(docId);
      const tags = (doc.tags || []).filter(t => t !== tag);
      return await this.updateDocument(docId, { tags });
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la suppression du tag");
    }
  }

  /**
   * Récupérer les dossiers
   */
  async getFolders() {
    try {
      const response = await API.get("/documents/folders");
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du chargement des dossiers");
    }
  }

  /**
   * Créer un dossier
   * @param {Object} data - Données du dossier
   */
  async createFolder(data) {
    try {
      const response = await API.post("/documents/folders", data);
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors de la création du dossier");
    }
  }

  /**
   * Déplacer un document vers un dossier
   * @param {String} docId - ID du document
   * @param {String} folderId - ID du dossier cible
   */
  async moveDocument(docId, folderId) {
    try {
      const response = await API.patch(`/documents/${docId}/move`, { folder: folderId });
      return response.data;
    } catch (error) {
      throw new Error(error.message || "Erreur lors du déplacement");
    }
  }
}

const documentService = new DocumentService();
export default documentService;

// Exports nommés pour la compatibilité
export const uploadDocument = (formData) => API.post("/documents", formData);
export const getDocuments = (params) => API.get("/documents", { params });
export const deleteDocument = (id) => API.delete(`/documents/${id}`);