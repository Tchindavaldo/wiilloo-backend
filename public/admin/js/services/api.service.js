/**
 * Service API principal pour les requêtes HTTP
 */
const ApiService = {
  
  /**
   * Effectuer une requête HTTP
   */
  async request(url, options = {}) {
    const defaultOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: API_CONFIG.REQUEST.TIMEOUT,
      ...options
    };
    
    // Ajouter le token d'authentification si disponible
    const token = this.getAuthToken();
    if (token) {
      defaultOptions.headers.Authorization = `Bearer ${token}`;
    }
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), defaultOptions.timeout);
      
      const response = await fetch(url, {
        ...defaultOptions,
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return await response.text();
      
    } catch (error) {
      console.error('Erreur API:', error);
      throw error;
    }
  },
  
  /**
   * Requête GET
   */
  async get(endpoint, params = {}) {
    const queryString = API_CONFIG.buildQueryString(params);
    const url = `${API_CONFIG.BASE_URL}${endpoint}${queryString ? '?' + queryString : ''}`;
    
    return this.request(url, { method: 'GET' });
  },
  
  /**
   * Requête POST
   */
  async post(endpoint, data = {}) {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    
    return this.request(url, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  /**
   * Requête PUT
   */
  async put(endpoint, data = {}) {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    
    return this.request(url, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  
  /**
   * Requête DELETE
   */
  async delete(endpoint) {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    
    return this.request(url, { method: 'DELETE' });
  },
  
  /**
   * Upload de fichier
   */
  async uploadFile(endpoint, formData, onProgress = null) {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      // Gestion du progrès
      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            onProgress(percentComplete);
          }
        });
      }
      
      // Gestion de la réponse
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (error) {
            resolve(xhr.responseText);
          }
        } else {
          reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
        }
      });
      
      // Gestion des erreurs
      xhr.addEventListener('error', () => {
        reject(new Error('Erreur réseau'));
      });
      
      xhr.addEventListener('timeout', () => {
        reject(new Error('Timeout'));
      });
      
      // Configuration et envoi
      xhr.open('POST', url);
      xhr.timeout = API_CONFIG.REQUEST.TIMEOUT;
      
      // Ajouter le token d'authentification si disponible
      const token = this.getAuthToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      
      xhr.send(formData);
    });
  },
  
  /**
   * Télécharger un fichier
   */
  async downloadFile(fileId, fileName = null) {
    const url = API_CONFIG.buildUrl(API_CONFIG.ENDPOINTS.DOWNLOAD, { fileId });
    
    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const blob = await response.blob();
      
      // Créer un lien de téléchargement
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName || `file_${fileId}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      return true;
      
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      throw error;
    }
  },
  
  /**
   * Gestion du token d'authentification
   */
  getAuthToken() {
    return localStorage.getItem('wiilloo_admin_token');
  },
  
  setAuthToken(token) {
    if (token) {
      localStorage.setItem('wiilloo_admin_token', token);
    } else {
      localStorage.removeItem('wiilloo_admin_token');
    }
  },
  
  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated() {
    return !!this.getAuthToken();
  },
  
  /**
   * Retry automatique pour les requêtes échouées
   */
  async requestWithRetry(url, options = {}, maxRetries = API_CONFIG.REQUEST.RETRY_ATTEMPTS) {
    let lastError;
    
    for (let i = 0; i <= maxRetries; i++) {
      try {
        return await this.request(url, options);
      } catch (error) {
        lastError = error;
        
        // Ne pas retry pour les erreurs 4xx (erreurs client)
        if (error.message.includes('HTTP 4')) {
          throw error;
        }
        
        // Attendre avant le prochain essai
        if (i < maxRetries) {
          await new Promise(resolve => 
            setTimeout(resolve, API_CONFIG.REQUEST.RETRY_DELAY * (i + 1))
          );
        }
      }
    }
    
    throw lastError;
  },
  
  /**
   * Gestion des erreurs globales
   */
  handleError(error) {
    console.error('Erreur API:', error);
    
    // Afficher une notification d'erreur
    if (window.NotificationService) {
      if (error.message.includes('HTTP 401')) {
        NotificationService.error('Session expirée. Veuillez vous reconnecter.');
        // Rediriger vers la page de connexion
        this.setAuthToken(null);
        window.location.reload();
      } else if (error.message.includes('HTTP 403')) {
        NotificationService.error('Accès non autorisé.');
      } else if (error.message.includes('HTTP 404')) {
        NotificationService.error('Ressource non trouvée.');
      } else if (error.message.includes('HTTP 500')) {
        NotificationService.error('Erreur serveur. Veuillez réessayer plus tard.');
      } else {
        NotificationService.error('Une erreur est survenue. Veuillez réessayer.');
      }
    }
    
    return error;
  }
};

// Export global
window.ApiService = ApiService;
