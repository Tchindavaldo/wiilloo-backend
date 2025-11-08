/**
 * Service pour la gestion des corrections
 */
const CorrectionService = {
  
  /**
   * Récupérer toutes les corrections avec pagination et filtres
   */
  async getCorrections(options = {}) {
    const params = {
      cursor: options.cursor || 0,
      limit: options.limit || API_CONFIG.PAGINATION.DEFAULT_LIMIT,
      sort: options.sort || 'date_desc',
      epreuveId: options.epreuveId || '',
      qualityLevel: options.qualityLevel || '',
      correcteurId: options.correcteurId || '',
      search: options.search || '',
      status: options.status || 'active'
    };
    
    try {
      return await ApiService.get(API_CONFIG.ENDPOINTS.CORRECTIONS, params);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Récupérer une correction par ID
   */
  async getCorrectionById(id) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.CORRECTION_BY_ID.replace(':id', id);
      return await ApiService.get(endpoint);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Créer une nouvelle correction
   */
  async createCorrection(data) {
    try {
      return await ApiService.post(API_CONFIG.ENDPOINTS.CORRECTIONS, data);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Mettre à jour une correction
   */
  async updateCorrection(id, data) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.CORRECTION_BY_ID.replace(':id', id);
      return await ApiService.put(endpoint, data);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Supprimer une correction
   */
  async deleteCorrection(id) {
    try {
      const endpoint = API_CONFIG.ENDPOINTS.CORRECTION_BY_ID.replace(':id', id);
      return await ApiService.delete(endpoint);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Récupérer les corrections d'une épreuve spécifique
   */
  async getCorrectionsByEpreuve(epreuveId, options = {}) {
    return await this.getCorrections({
      ...options,
      epreuveId: epreuveId
    });
  },
  
  /**
   * Uploader des fichiers pour une correction
   */
  async uploadCorrectionFiles(files, correctionData = {}, onProgress = null) {
    const formData = new FormData();
    
    // Ajouter les fichiers
    files.forEach((file, index) => {
      formData.append('files', file);
    });
    
    // Ajouter les métadonnées de la correction
    Object.keys(correctionData).forEach(key => {
      formData.append(key, correctionData[key]);
    });
    
    try {
      return await ApiService.uploadFile(API_CONFIG.ENDPOINTS.UPLOAD, formData, onProgress);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Obtenir les statistiques des corrections
   */
  async getCorrectionStats() {
    try {
      return await ApiService.get(API_CONFIG.ENDPOINTS.STATS + '/corrections');
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Archiver une correction
   */
  async archiveCorrection(id) {
    try {
      return await this.updateCorrection(id, { status: 'archived' });
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Restaurer une correction archivée
   */
  async restoreCorrection(id) {
    try {
      return await this.updateCorrection(id, { status: 'active' });
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Valider les données d'une correction
   */
  validateCorrectionData(data) {
    const errors = [];
    
    if (!data.epreuveId) {
      errors.push('L\'ID de l\'épreuve est obligatoire');
    }
    
    if (!data.qualityLevel) {
      errors.push('Le niveau de qualité est obligatoire');
    }
    
    if (!API_CONFIG.FILTERS.QUALITY_LEVELS.find(q => q.value === data.qualityLevel)) {
      errors.push('Le niveau de qualité n\'est pas valide');
    }
    
    if (!data.correcteurNom || data.correcteurNom.trim().length < 2) {
      errors.push('Le nom du correcteur doit contenir au moins 2 caractères');
    }
    
    if (!data.correcteurEmail || !this.isValidEmail(data.correcteurEmail)) {
      errors.push('L\'email du correcteur n\'est pas valide');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },
  
  /**
   * Valider un email
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  
  /**
   * Formater les données de correction pour l'affichage
   */
  formatCorrectionForDisplay(correction) {
    return {
      ...correction,
      formattedDate: FormatUtils.formatDate(correction.createdAt),
      formattedDateTime: FormatUtils.formatDateTime(correction.createdAt),
      formattedQuality: FormatUtils.formatQualityLevel(correction.qualityLevel),
      formattedStatus: FormatUtils.formatStatus(correction.status),
      formattedDownloadCount: FormatUtils.formatDownloadCount(correction.downloadCount),
      truncatedCommentaires: FormatUtils.truncate(correction.commentaires, 100)
    };
  },
  
  /**
   * Obtenir les correcteurs actifs
   */
  async getCorrecteurs() {
    try {
      return await ApiService.get('/api/correcteurs');
    } catch (error) {
      throw ApiService.handleError(error);
    }
  },
  
  /**
   * Créer ou récupérer un correcteur
   */
  async getOrCreateCorrecteur(correcteurData) {
    try {
      return await ApiService.post('/api/correcteurs', correcteurData);
    } catch (error) {
      throw ApiService.handleError(error);
    }
  }
};

// Export global
window.CorrectionService = CorrectionService;
