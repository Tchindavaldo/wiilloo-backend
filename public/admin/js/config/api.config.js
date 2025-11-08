/**
 * Configuration API pour l'interface d'administration Wiilloo
 */
const API_CONFIG = {
  // URL de base de l'API
  BASE_URL: window.location.origin,
  
  // Endpoints principaux
  ENDPOINTS: {
    // Épreuves
    EPREUVES: '/api/epreuves',
    EPREUVE_BY_ID: '/api/epreuves/:id',
    
    // Corrections
    CORRECTIONS: '/api/corrections',
    CORRECTION_BY_ID: '/api/corrections/:id',
    
    // Upload
    UPLOAD: '/api/upload',
    DOWNLOAD: '/api/upload/download/:fileId',
    
    // Gemini AI
    GEMINI_OCR: '/api/gemini/ocr',
    GEMINI_PROCESS: '/api/gemini/process',
    GEMINI_CONVERSATIONS: '/api/gemini/conversations',
    
    // Statistiques
    STATS: '/api/stats'
  },
  
  // Configuration des requêtes
  REQUEST: {
    TIMEOUT: 30000, // 30 secondes
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000 // 1 seconde
  },
  
  // Pagination par défaut
  PAGINATION: {
    DEFAULT_LIMIT: 18,
    MAX_LIMIT: 100,
    DEFAULT_CURSOR: 0
  },
  
  // Regroupement par défaut
  GROUPING: {
    DEFAULT_ITEMS_PER_GROUP: 4,
    DEFAULT_GROUPS_LIMIT: 18,
    AVAILABLE_GROUP_FIELDS: [
      'schoolName',
      'matiere',
      'niveau',
      'categorie',
      'annee',
      'createdBy'
    ]
  },
  
  // Filtres disponibles
  FILTERS: {
    MATIERES: [
      'Mathématiques',
      'Physique',
      'Chimie',
      'SVT',
      'Français',
      'Anglais',
      'Histoire',
      'Géographie'
    ],
    NIVEAUX: [
      'Sixième',
      'Cinquième',
      'Quatrième',
      'Troisième',
      'Seconde',
      'Première',
      'Terminale'
    ],
    CATEGORIES: [
      'Devoir',
      'Contrôle',
      'Examen',
      'Exercice',
      'TP'
    ],
    STATUTS: [
      { value: 'active', label: 'Actif' },
      { value: 'archived', label: 'Archivé' },
      { value: 'draft', label: 'Brouillon' }
    ],
    QUALITY_LEVELS: [
      { value: 'excellent', label: 'Excellent' },
      { value: 'good', label: 'Bon' },
      { value: 'average', label: 'Moyen' },
      { value: 'poor', label: 'Faible' }
    ]
  },
  
  // Types de fichiers acceptés
  FILE_TYPES: {
    IMAGES: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    DOCUMENTS: ['pdf', 'doc', 'docx'],
    ALL_ACCEPTED: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'doc', 'docx']
  },
  
  // Tailles de fichiers (en bytes)
  FILE_SIZES: {
    MAX_IMAGE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_DOCUMENT_SIZE: 50 * 1024 * 1024, // 50MB
    MAX_TOTAL_SIZE: 100 * 1024 * 1024 // 100MB
  }
};

// Fonction utilitaire pour construire les URLs
API_CONFIG.buildUrl = function(endpoint, params = {}) {
  let url = this.BASE_URL + endpoint;
  
  // Remplacer les paramètres dans l'URL (:id, :fileId, etc.)
  Object.keys(params).forEach(key => {
    url = url.replace(`:${key}`, params[key]);
  });
  
  return url;
};

// Fonction utilitaire pour construire les query strings
API_CONFIG.buildQueryString = function(params) {
  const searchParams = new URLSearchParams();
  
  Object.keys(params).forEach(key => {
    if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
      searchParams.append(key, params[key]);
    }
  });
  
  return searchParams.toString();
};

// Export global
window.API_CONFIG = API_CONFIG;
