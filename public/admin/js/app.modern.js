/**
 * 🚀 WIILLOO ADMIN - Orchestrateur Moderne
 * Design System Futuriste 2024+
 */
const WiillooAdmin = {
  
  state: {
    initialized: false,
    currentPage: 'dashboard',
    user: null,
    apiStatus: 'unknown'
  },
  
  async init() {
    try {
      console.log('🚀 Initialisation Wiilloo Admin Futuriste...');
      
      // Vérifier les dépendances
      this.checkDependencies();
      
      // Initialiser les composants UI
      await this.initComponents();
      
      // Configurer le routage
      this.initRouter();
      
      // Vérifier l'API
      await this.checkApiStatus();
      
      // Charger la page initiale
      await this.loadInitialPage();
      
      this.state.initialized = true;
      
      console.log('✅ Wiilloo Admin Futuriste prêt !');
      
      if (window.NotificationService) {
        NotificationService.success('Interface futuriste chargée avec succès ! 🚀');
      }
      
    } catch (error) {
      console.error('❌ Erreur initialisation:', error);
      this.handleInitError(error);
    }
  },
  
  checkDependencies() {
    const required = ['API_CONFIG', 'DOMUtils', 'HeaderComponent', 'SidebarComponent', 'DashboardPage'];
    const missing = required.filter(dep => !window[dep]);
    
    if (missing.length > 0) {
      console.warn('⚠️ Dépendances manquantes:', missing);
    }
  },
  
  async initComponents() {
    console.log('🎨 Initialisation des composants modernes...');
    
    if (window.HeaderComponent) {
      HeaderComponent.init();
    }
    
    if (window.SidebarComponent) {
      SidebarComponent.init();
    }
    
    if (window.NotificationService) {
      NotificationService.init();
    }
    
    console.log('✅ Composants initialisés');
  },
  
  initRouter() {
    window.Router = {
      navigate: (page) => {
        this.navigateToPage(page);
      },
      getCurrentPage: () => {
        const hash = window.location.hash.substring(1);
        return hash || 'dashboard';
      }
    };
    
    window.addEventListener('hashchange', () => {
      const page = Router.getCurrentPage();
      this.navigateToPage(page);
    });
  },
  
  async checkApiStatus() {
    try {
      const response = await fetch(API_CONFIG.BASE_URL + '/api/epreuves?limit=1');
      
      if (response.ok) {
        this.state.apiStatus = 'online';
        if (window.SidebarComponent) {
          SidebarComponent.updateApiStatus(true);
        }
      } else {
        throw new Error('API non accessible');
      }
      
    } catch (error) {
      console.warn('⚠️ API hors ligne:', error);
      this.state.apiStatus = 'offline';
      
      if (window.SidebarComponent) {
        SidebarComponent.updateApiStatus(false);
      }
    }
  },
  
  async loadInitialPage() {
    const initialPage = Router.getCurrentPage();
    await this.navigateToPage(initialPage);
  },
  
  async navigateToPage(page) {
    try {
      console.log(`📄 Navigation: ${page}`);
      
      this.state.currentPage = page;
      
      if (window.location.hash.substring(1) !== page) {
        window.location.hash = page;
      }
      
      if (window.SidebarComponent) {
        SidebarComponent.setActiveMenuItem(page);
      }
      
      await this.loadPage(page);
      
    } catch (error) {
      console.error(`❌ Erreur navigation ${page}:`, error);
      this.showError(`Impossible de charger ${page}`);
    }
  },
  
  async loadPage(page) {
    const mainContent = DOMUtils.select('#page-content');
    if (!mainContent) return;
    
    // Loader moderne
    DOMUtils.setHTML(mainContent, `
      <div class="flex items-center justify-center" style="min-height: 400px;">
        <div class="text-center">
          <div class="modern-loader"></div>
          <p style="color: var(--text-dim); margin-top: 1rem;">Chargement...</p>
        </div>
      </div>
    `);
    
    try {
      switch (page) {
        case 'dashboard':
          if (window.DashboardPage) {
            await DashboardPage.init();
          }
          break;
          
        case 'epreuves':
          if (window.EpreuvesPage) {
            await EpreuvesPage.init();
          } else {
            this.showComingSoonPage(page);
          }
          break;
          
        case 'corrections':
          if (window.CorrectionsPage) {
            await CorrectionsPage.init();
          } else {
            this.showComingSoonPage(page);
          }
          break;
          
        case 'upload':
        case 'schools':
        case 'analytics':
        case 'settings':
          this.showComingSoonPage(page);
          break;
          
        default:
          this.showNotFoundPage(page);
      }
      
    } catch (error) {
      console.error(`❌ Erreur chargement ${page}:`, error);
      this.showErrorPage(error.message);
    }
  },
  
  showComingSoonPage(page) {
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, `
      <div class="flex items-center justify-center" style="min-height: 500px;">
        <div class="text-center" style="max-width: 400px;">
          <div style="font-size: 4rem; margin-bottom: 1rem;">🚀</div>
          <h2 style="font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
            Bientôt Disponible
          </h2>
          <p style="color: var(--text-dim); margin-bottom: 2rem;">
            La page <strong>${page}</strong> est en cours de développement.
          </p>
          <button class="btn btn-primary" onclick="WiillooAdmin.navigateToPage('dashboard')">
            <i class="fas fa-arrow-left"></i>
            Retour au Dashboard
          </button>
        </div>
      </div>
    `);
  },
  
  showNotFoundPage(page) {
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, `
      <div class="flex items-center justify-center" style="min-height: 500px;">
        <div class="text-center">
          <div style="font-size: 4rem; margin-bottom: 1rem;">❌</div>
          <h2 style="font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem;">Page introuvable</h2>
          <p style="color: var(--text-dim); margin-bottom: 2rem;">
            La page "${page}" n'existe pas.
          </p>
          <button class="btn btn-primary" onclick="WiillooAdmin.navigateToPage('dashboard')">
            Retour au Dashboard
          </button>
        </div>
      </div>
    `);
  },
  
  showErrorPage(message) {
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, `
      <div class="flex items-center justify-center" style="min-height: 500px;">
        <div class="text-center">
          <div style="font-size: 4rem; margin-bottom: 1rem;">⚠️</div>
          <h2 style="font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem;">Erreur</h2>
          <p style="color: var(--text-dim); margin-bottom: 2rem;">${message}</p>
          <div class="flex gap-4 justify-center">
            <button class="btn btn-primary" onclick="location.reload()">
              <i class="fas fa-sync-alt"></i>
              Actualiser
            </button>
            <button class="btn btn-primary" onclick="WiillooAdmin.navigateToPage('dashboard')">
              Dashboard
            </button>
          </div>
        </div>
      </div>
    `);
  },
  
  handleInitError(error) {
    console.error('💥 Erreur critique:', error);
    document.body.innerHTML = `
      <div class="flex items-center justify-center" style="min-height: 100vh; background: var(--bg-dark);">
        <div class="text-center" style="padding: 2rem;">
          <div style="font-size: 5rem; margin-bottom: 1rem;">💥</div>
          <h1 style="font-size: 2rem; font-weight: 700; color: white; margin-bottom: 0.5rem;">
            Erreur d'initialisation
          </h1>
          <p style="color: rgba(255,255,255,0.6); margin-bottom: 1rem;">
            ${error.message}
          </p>
          <button class="btn btn-primary" onclick="location.reload()">
            <i class="fas fa-sync-alt"></i>
            Réessayer
          </button>
        </div>
      </div>
    `;
  },
  
  showError(message) {
    if (window.NotificationService) {
      NotificationService.error(message);
    } else {
      alert(message);
    }
  }
};

// Ajouter le loader CSS
const loaderStyle = document.createElement('style');
loaderStyle.textContent = `
  .modern-loader {
    width: 48px;
    height: 48px;
    border: 3px solid rgba(99, 102, 241, 0.2);
    border-top: 3px solid #6366f1;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin: 0 auto;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(loaderStyle);

// Initialiser quand le DOM est prêt
DOMUtils.ready(() => {
  WiillooAdmin.init();
});

// Export global
window.WiillooAdmin = WiillooAdmin;

console.log('🎨 Wiilloo Admin - Orchestrateur Futuriste chargé');
