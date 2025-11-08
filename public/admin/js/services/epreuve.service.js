/**
 * Service pour la gestion des épreuves
 */
const EpreuveService = {
  
  /**
   * Récupérer toutes les épreuves avec pagination et filtres
   */
  async getEpreuves(options = {}) {
    const params = {
      cursor: options.cursor || 0,
      limit: options.limit || API_CONFIG.PAGINATION.DEFAULT_LIMIT,
      sort: options.sort || 'date_desc',
      matiere: options.matiere || '',
      niveau: options.niveau || '',
      categorie: options.categorie || '',
      annee: options.annee || '',
      schoolName: options.schoolName || '',
      search: options.search || '',
      createdBy: options.createdBy || '',
      status: options.status || 'active',
      // Paramètres de regroupement
      groupBy: options.groupBy || '',
      itemsPerGroup: options.itemsPerGroup || API_CONFIG.GROUPING.DEFAULT_ITEMS_PER_GROUP,
      groupsLimit: options.groupsLimit || API_CONFIG.GROUPING.DEFAULT_GROUPS_LIMIT
    };
    
    try {
      return await ApiService.get(API_CONFIG.ENDPOINTS.EPREUVES, params);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Récupérer une épreuve par ID
   */
  async getEpreuveById(id) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.EPREUVE_BY_ID.replace(':id', id);
      return await ApiService.get(endpoint);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Créer une nouvelle épreuve
   */
  async createEpreuve(data) {
    try {
      return await ApiService.post(API_CONFIG.ENDPOINTS.EPREUVES, data);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Mettre à jour une épreuve
   */
  async updateEpreuve(id, data) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.EPREUVE_BY_ID.replace(':id', id);
      return await ApiService.put(endpoint, data);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Supprimer une épreuve
   */
  async deleteEpreuve(id) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.EPREUVE_BY_ID.replace(':id', id);
      return await ApiService.delete(endpoint);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Uploader des fichiers pour une épreuve
   */
  async uploadFiles(files, epreuveData = {}, onProgress = null) {
    const formData = new FormData();
    
    // Ajouter les fichiers
    files.forEach((file, index) => {
      formData.append('files', file);
    });
    
    // Ajouter les métadonnées de l'épreuve
    Object.keys(epreuveData).forEach(key => {
      formData.append(key, epreuveData[key]);
    });
    
    try {
      return await ApiService.uploadFile(API_CONFIG.ENDPOINTS.UPLOAD, formData, onProgress);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Rechercher des épreuves avec regroupement dynamique
   */
  async searchEpreuvesGrouped(searchTerm, groupBy, options = {}) {
    const params = {
      search: searchTerm,
      groupBy: groupBy,
      itemsPerGroup: options.itemsPerGroup || 4,
      groupsLimit: options.groupsLimit || 18,
      matiere: options.matiere || '',
      niveau: options.niveau || '',
      categorie: options.categorie || '',
      annee: options.annee || '',
      status: options.status || 'active'
    };
    
    try {
      return await ApiService.get(API_CONFIG.ENDPOINTS.EPREUVES, params);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Obtenir les statistiques des épreuves
   */
  async getEpreuveStats() {
    try {
      return await ApiService.get(API_CONFIG.ENDPOINTS.STATS + '/epreuves');
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Archiver une épreuve
   */
  async archiveEpreuve(id) {
    try {
      return await this.updateEpreuve(id, { status: 'archived' });
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Restaurer une épreuve archivée
   */
  async restoreEpreuve(id) {
    try {
      return await this.updateEpreuve(id, { status: 'active' });
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Dupliquer une épreuve
   */
  async duplicateEpreuve(id) {
    try {
      const epreuve = await this.getEpreuveById(id);
      
      // Supprimer les champs qui ne doivent pas être dupliqués
      const { id: _, createdAt, updatedAt, downloadCount, ...duplicateData } = epreuve.data;
      
      // Ajouter un suffixe au titre
      duplicateData.titre = `${duplicateData.titre} (Copie)`;
      
      return await this.createEpreuve(duplicateData);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Valider les données d'une épreuve
   */
  validateEpreuveData(data) {
    const errors = [];
    
    if (!data.titre || data.titre.trim().length < 3) {
      errors.push('Le titre doit contenir au moins 3 caractères');
    }
    
    if (!data.matiere) {
      errors.push('La matière est obligatoire');
    }
    
    if (!data.niveau) {
      errors.push('Le niveau est obligatoire');
    }
    
    if (!data.categorie) {
      errors.push('La catégorie est obligatoire');
    }
    
    if (!data.schoolName || data.schoolName.trim().length < 2) {
      errors.push('Le nom de l\'école doit contenir au moins 2 caractères');
    }
    
    if (data.duree && (isNaN(data.duree) || data.duree < 1)) {
      errors.push('La durée doit être un nombre positif');
    }
    
    if (data.annee && (isNaN(data.annee) || data.annee < 2000 || data.annee > 2100)) {
      errors.push('L\'année doit être comprise entre 2000 et 2100');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },
  
  /**
   * Formater les données d'épreuve pour l'affichage
   */
  formatEpreuveForDisplay(epreuve) {
    return {
      ...epreuve,
      formattedDate: FormatUtils.formatDate(epreuve.createdAt),
      formattedDateTime: FormatUtils.formatDateTime(epreuve.createdAt),
      formattedDuration: FormatUtils.formatDuration(epreuve.duree),
      formattedStatus: FormatUtils.formatStatus(epreuve.status),
      formattedMatiere: FormatUtils.formatMatiere(epreuve.matiere),
      formattedNiveau: FormatUtils.formatNiveau(epreuve.niveau),
      formattedDownloadCount: FormatUtils.formatDownloadCount(epreuve.downloadCount),
      truncatedDescription: FormatUtils.truncate(epreuve.description, 100)
    };
  }
};

// Export global
window.EpreuveService = EpreuveService;
