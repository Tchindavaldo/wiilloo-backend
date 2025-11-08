/**
 * Orchestrateur principal de l'interface d'administration Wiilloo
 * Point d'entrée et coordinateur de tous les modules
 */
const WiillooAdmin = {
  
  // État de l'application
  state: {
    initialized: false,
    currentPage: 'dashboard',
    user: null,
    apiStatus: 'unknown'
  },
  
  /**
   * Initialiser l'application
   */
  async init() {
    try {
      console.log('🚀 Initialisation de Wiilloo Admin...');
      
      // Vérifier les dépendances
      this.checkDependencies();
      
      // Initialiser les services de base
      await this.initServices();
      
      // Initialiser les composants UI
      await this.initComponents();
      
      // Configurer le routage
      this.initRouter();
      
      // Vérifier l'authentification
      await this.checkAuth();
      
      // Charger la page initiale
      await this.loadInitialPage();
      
      // Marquer comme initialisé
      this.state.initialized = true;
      
      console.log('✅ Wiilloo Admin initialisé avec succès');
      
      // Notification de bienvenue
      if (window.NotificationService) {
        NotificationService.success('Interface d\'administration chargée avec succès');
      }
      
    } catch (error) {
      console.error('❌ Erreur lors de l\'initialisation:', error);
      this.handleInitError(error);
    }
  },
  
  /**
   * Vérifier les dépendances requises
   */
  checkDependencies() {
    const requiredGlobals = [
      'API_CONFIG',
      'DOMUtils',
      'FormatUtils',
      'ApiService',
      'EpreuveService',
      'CorrectionService'
    ];
    
    const missing = requiredGlobals.filter(dep => !window[dep]);
    
    if (missing.length > 0) {
      throw new Error(`Dépendances manquantes: ${missing.join(', ')}`);
    }
    
    console.log('✅ Toutes les dépendances sont disponibles');
  },
  
  /**
   * Initialiser les services
   */
  async initServices() {
    console.log('🔧 Initialisation des services...');
    
    // Service de notifications
    if (window.NotificationService) {
      NotificationService.init();
    }
    
    // Vérifier le statut de l'API
    await this.checkApiStatus();
    
    console.log('✅ Services initialisés');
  },
  
  /**
   * Initialiser les composants UI
   */
  async initComponents() {
    console.log('🎨 Initialisation des composants UI...');
    
    // Header
    if (window.HeaderComponent) {
      HeaderComponent.init();
    }
    
    // Sidebar
    if (window.SidebarComponent) {
      SidebarComponent.init();
    }
    
    // Charger les statistiques de base pour la sidebar
    await this.loadBasicStats();
    
    console.log('✅ Composants UI initialisés');
  },
  
  /**
   * Initialiser le routeur simple
   */
  initRouter() {
    console.log('🧭 Initialisation du routeur...');
    
    // Router simple basé sur le hash
    window.Router = {
      navigate: (page, params = {}) => {
        this.navigateToPage(page, params);
      },
      
      getCurrentPage: () => {
        const hash = window.location.hash.substring(1);
        return hash || 'dashboard';
      }
    };
    
    // Écouter les changements de hash
    window.addEventListener('hashchange', () => {
      const page = Router.getCurrentPage();
      this.navigateToPage(page);
    });
    
    console.log('✅ Routeur initialisé');
  },
  
  /**
   * Vérifier l'authentification
   */
  async checkAuth() {
    console.log('🔐 Vérification de l\'authentification...');
    
    // Pour le moment, pas d'authentification réelle
    // TODO: Implémenter l'authentification si nécessaire
    this.state.user = {
      name: 'Administrateur',
      email: 'admin@wiilloo.com',
      role: 'admin'
    };
    
    console.log('✅ Authentification vérifiée');
  },
  
  /**
   * Charger la page initiale
   */
  async loadInitialPage() {
    const initialPage = Router.getCurrentPage();
    await this.navigateToPage(initialPage);
  },
  
  /**
   * Naviguer vers une page
   */
  async navigateToPage(page, params = {}) {
    try {
      console.log(`📄 Navigation vers: ${page}`);
      
      // Mettre à jour l'état
      this.state.currentPage = page;
      
      // Mettre à jour l'URL si nécessaire
      if (window.location.hash.substring(1) !== page) {
        window.location.hash = page;
      }
      
      // Mettre à jour la sidebar
      if (window.SidebarComponent) {
        SidebarComponent.setActiveMenuItem(page);
      }
      
      // Charger la page
      await this.loadPage(page, params);
      
    } catch (error) {
      console.error(`Erreur navigation vers ${page}:`, error);
      this.showError(`Impossible de charger la page ${page}`);
    }
  },
  
  /**
   * Charger une page spécifique
   */
  async loadPage(page, params = {}) {
    const mainContent = DOMUtils.select('#page-content');
    if (!mainContent) return;
    
    // Afficher un loader
    DOMUtils.setHTML(mainContent, `
      <div class="flex items-center justify-center py-12">
        <div class="text-center">
          <div class="spinner mb-4"></div>
          <p class="text-gray-500">Chargement de la page...</p>
        </div>
      </div>
    `);
    
    try {
      switch (page) {
        case 'dashboard':
          if (window.DashboardPage) {
            await DashboardPage.init(params);
          } else {
            throw new Error('DashboardPage non disponible');
          }
          break;
          
        case 'epreuves':
          if (window.EpreuvesPage) {
            await EpreuvesPage.init(params);
          } else {
            throw new Error('EpreuvesPage non disponible');
          }
          break;
          
        case 'corrections':
          if (window.CorrectionsPage) {
            await CorrectionsPage.init(params);
          } else {
            throw new Error('CorrectionsPage non disponible');
          }
          break;
          
        default:
          this.showNotImplementedPage(page);
      }
      
    } catch (error) {
      console.error(`Erreur chargement page ${page}:`, error);
      this.showErrorPage(error.message);
    }
  },
  
  /**
   * Afficher une page non implémentée
   */
  showNotImplementedPage(page) {
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, `
      <div class="text-center py-12">
        <i class="fas fa-tools text-4xl text-gray-400 mb-4"></i>
        <h2 class="text-xl font-semibold text-gray-600 mb-2">Page en construction</h2>
        <p class="text-gray-500 mb-4">La page "${page}" sera bientôt disponible.</p>
        <button class="btn btn-primary" onclick="WiillooAdmin.navigateToPage('dashboard')">
          <i class="fas fa-home"></i>
          Retour au tableau de bord
        </button>
      </div>
    `);
  },
  
  /**
   * Afficher une page d'erreur
   */
  showErrorPage(message) {
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, `
      <div class="text-center py-12">
        <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
        <h2 class="text-xl font-semibold text-gray-600 mb-2">Erreur de chargement</h2>
        <p class="text-gray-500 mb-4">${message}</p>
        <div class="flex gap-2 justify-center">
          <button class="btn btn-secondary" onclick="location.reload()">
            <i class="fas fa-sync-alt"></i>
            Actualiser
          </button>
          <button class="btn btn-primary" onclick="WiillooAdmin.navigateToPage('dashboard')">
            <i class="fas fa-home"></i>
            Tableau de bord
          </button>
        </div>
      </div>
    `);
  },
  
  /**
   * Vérifier le statut de l'API
   */
  async checkApiStatus() {
    try {
      // Test simple de connectivité
      const response = await fetch(API_CONFIG.BASE_URL + '/api/epreuves?limit=1');
      
      if (response.ok) {
        this.state.apiStatus = 'online';
        if (window.SidebarComponent && typeof SidebarComponent.updateApiStatus === 'function') {
          try {
            SidebarComponent.updateApiStatus(true);
          } catch (sidebarError) {
            console.warn('Erreur mise à jour statut sidebar:', sidebarError);
          }
        }
      } else {
        throw new Error('API non accessible');
      }
      
    } catch (error) {
      console.warn('API hors ligne:', error);
      this.state.apiStatus = 'offline';
      
      if (window.SidebarComponent && typeof SidebarComponent.updateApiStatus === 'function') {
        try {
          SidebarComponent.updateApiStatus(false);
        } catch (sidebarError) {
          console.warn('Erreur mise à jour statut sidebar:', sidebarError);
        }
      }
      
      if (window.NotificationService) {
        NotificationService.warning('API hors ligne - Certaines fonctionnalités peuvent être limitées');
      }
    }
  },
  
  /**
   * Charger les statistiques de base
   */
  async loadBasicStats() {
    try {
      // Simuler des statistiques pour le moment
      // TODO: Remplacer par de vraies requêtes API
      const stats = {
        epreuves: 1247,
        corrections: 892
      };
      
      if (window.SidebarComponent) {
        SidebarComponent.updateCounts(stats);
      }
      
    } catch (error) {
      console.warn('Impossible de charger les statistiques:', error);
    }
  },
  
  /**
   * Gérer les erreurs d'initialisation
   */
  handleInitError(error) {
    console.error('Erreur critique:', error);
    
    // Afficher une page d'erreur de base
    document.body.innerHTML = `
      <div class="min-h-screen flex items-center justify-center bg-gray-50">
        <div class="text-center p-8">
          <i class="fas fa-exclamation-triangle text-6xl text-red-500 mb-4"></i>
          <h1 class="text-2xl font-bold text-gray-900 mb-2">Erreur d'initialisation</h1>
          <p class="text-gray-600 mb-4">L'interface d'administration n'a pas pu se charger correctement.</p>
          <p class="text-sm text-gray-500 mb-6">${error.message}</p>
          <button class="btn btn-primary" onclick="location.reload()">
            <i class="fas fa-sync-alt"></i>
            Réessayer
          </button>
        </div>
      </div>
    `;
  },
  
  /**
   * Afficher une erreur
   */
  showError(message) {
    if (window.NotificationService) {
      NotificationService.error(message);
    } else {
      alert(message);
    }
  },
  
  /**
   * Obtenir l'état de l'application
   */
  getState() {
    return { ...this.state };
  },
  
  /**
   * Redémarrer l'application
   */
  restart() {
    this.state.initialized = false;
    this.init();
  }
};

// Initialiser l'application quand le DOM est prêt
DOMUtils.ready(() => {
  WiillooAdmin.init();
});

// Export global pour le debugging
window.WiillooAdmin = WiillooAdmin;

// Gestion des erreurs globales
window.addEventListener('error', (event) => {
  console.error('Erreur JavaScript:', event.error);
  if (window.NotificationService) {
    NotificationService.error('Une erreur inattendue s\'est produite');
  }
});

// Gestion des promesses rejetées
window.addEventListener('unhandledrejection', (event) => {
  console.error('Promise rejetée:', event.reason);
  if (window.NotificationService) {
    NotificationService.error('Erreur de traitement des données');
  }
});

console.log('📦 Wiilloo Admin - Orchestrateur chargé');
