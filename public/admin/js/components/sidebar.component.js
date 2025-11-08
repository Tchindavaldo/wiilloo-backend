/**
 * Composant Sidebar pour la navigation
 */
const SidebarComponent = {
  
  /**
   * Initialiser la sidebar
   */
  init() {
    this.render();
    this.bindEvents();
    this.setActiveMenuItem();
  },
  
  /**
   * Rendre la sidebar
   */
  render() {
    const sidebarElement = DOMUtils.select('#sidebar');
    if (!sidebarElement) return;
    
    const sidebarHTML = `
      <div class="p-6">
        <!-- Navigation principale -->
        <nav class="space-y-2">
          <a href="#dashboard" class="nav-item" data-page="dashboard">
            <i class="fas fa-chart-dashboard"></i>
            <span>Tableau de bord</span>
          </a>
          
          <a href="#epreuves" class="nav-item" data-page="epreuves">
            <i class="fas fa-file-text"></i>
            <span>Épreuves</span>
            <span class="nav-badge" id="epreuves-count">0</span>
          </a>
          
          <a href="#corrections" class="nav-item" data-page="corrections">
            <i class="fas fa-check-circle"></i>
            <span>Corrections</span>
            <span class="nav-badge" id="corrections-count">0</span>
          </a>
          
          <div class="nav-separator"></div>
          
          <div class="nav-section">
            <h3 class="nav-section-title">Outils IA</h3>
            
            <a href="#gemini-ocr" class="nav-item" data-page="gemini-ocr">
              <i class="fas fa-eye"></i>
              <span>OCR Gemini</span>
            </a>
            
            <a href="#gemini-chat" class="nav-item" data-page="gemini-chat">
              <i class="fas fa-robot"></i>
              <span>Chat Gemini</span>
            </a>
          </div>
          
          <div class="nav-separator"></div>
          
          <div class="nav-section">
            <h3 class="nav-section-title">Administration</h3>
            
            <a href="#stats" class="nav-item" data-page="stats">
              <i class="fas fa-chart-bar"></i>
              <span>Statistiques</span>
            </a>
            
            <a href="#settings" class="nav-item" data-page="settings">
              <i class="fas fa-cog"></i>
              <span>Paramètres</span>
            </a>
          </div>
        </nav>
      </div>
      
      <!-- Informations système -->
      <div class="mt-auto p-6 border-t border-gray-200">
        <div class="text-xs text-gray-500 space-y-1">
          <div class="flex items-center justify-between">
            <span>Version</span>
            <span>1.0.0</span>
          </div>
          <div class="flex items-center justify-between">
            <span>Statut API</span>
            <span class="flex items-center gap-1">
              <div class="indicator indicator-online"></div>
              <span>En ligne</span>
            </span>
          </div>
        </div>
      </div>
    `;
    
    DOMUtils.setHTML(sidebarElement, sidebarHTML);
  },
  
  /**
   * Lier les événements
   */
  bindEvents() {
    // Navigation
    const navItems = DOMUtils.selectAll('.nav-item[data-page]');
    navItems.forEach(item => {
      DOMUtils.on(item, 'click', (e) => {
        e.preventDefault();
        const page = item.getAttribute('data-page');
        this.navigateToPage(page);
      });
    });
    
    // Fermer la sidebar sur mobile après navigation
    DOMUtils.on(document, 'click', (e) => {
      if (window.innerWidth <= 1024) {
        const sidebar = DOMUtils.select('#sidebar');
        if (sidebar && !sidebar.contains(e.target) && !e.target.closest('#sidebar-toggle')) {
          DOMUtils.removeClass(sidebar, 'open');
        }
      }
    });
  },
  
  /**
   * Naviguer vers une page
   */
  navigateToPage(page) {
    // Mettre à jour l'élément actif
    this.setActiveMenuItem(page);
    
    // Fermer la sidebar sur mobile
    if (window.innerWidth <= 1024) {
      const sidebar = DOMUtils.select('#sidebar');
      DOMUtils.removeClass(sidebar, 'open');
    }
    
    // Naviguer vers la page
    if (window.Router) {
      Router.navigate(page);
    } else {
      // Fallback si le router n'est pas encore chargé
      this.loadPage(page);
    }
  },
  
  /**
   * Charger une page directement
   */
  async loadPage(page) {
    const mainContent = DOMUtils.select('#page-content');
    if (!mainContent) return;
    
    try {
      // Afficher un loader
      DOMUtils.setHTML(mainContent, DOMUtils.createLoader('Chargement de la page...').outerHTML);
      
      // Charger la page appropriée
      switch (page) {
        case 'dashboard':
          if (window.DashboardPage) {
            await DashboardPage.init();
          }
          break;
        case 'epreuves':
          if (window.EpreuvesPage) {
            await EpreuvesPage.init();
          }
          break;
        case 'corrections':
          if (window.CorrectionsPage) {
            await CorrectionsPage.init();
          }
          break;
        default:
          DOMUtils.setHTML(mainContent, `
            <div class="text-center py-12">
              <i class="fas fa-construction text-4xl text-gray-400 mb-4"></i>
              <h2 class="text-xl font-semibold text-gray-600 mb-2">Page en construction</h2>
              <p class="text-gray-500">Cette page sera bientôt disponible.</p>
            </div>
          `);
      }
    } catch (error) {
      console.error('Erreur chargement page:', error);
      DOMUtils.setHTML(mainContent, `
        <div class="text-center py-12">
          <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
          <h2 class="text-xl font-semibold text-gray-600 mb-2">Erreur de chargement</h2>
          <p class="text-gray-500">Impossible de charger la page. Veuillez réessayer.</p>
          <button class="btn btn-primary mt-4" onclick="location.reload()">
            Actualiser la page
          </button>
        </div>
      `);
    }
  },
  
  /**
   * Définir l'élément de menu actif
   */
  setActiveMenuItem(activePage = 'dashboard') {
    // Supprimer la classe active de tous les éléments
    const navItems = DOMUtils.selectAll('.nav-item');
    navItems.forEach(item => {
      DOMUtils.removeClass(item, 'nav-item-active');
    });
    
    // Ajouter la classe active à l'élément sélectionné
    const activeItem = DOMUtils.select(`.nav-item[data-page="${activePage}"]`);
    if (activeItem) {
      DOMUtils.addClass(activeItem, 'nav-item-active');
    }
  },
  
  /**
   * Mettre à jour les compteurs
   */
  updateCounts(counts = {}) {
    if (counts.epreuves !== undefined) {
      const epreuvesCount = DOMUtils.select('#epreuves-count');
      if (epreuvesCount) {
        epreuvesCount.textContent = counts.epreuves;
      }
    }
    
    if (counts.corrections !== undefined) {
      const correctionsCount = DOMUtils.select('#corrections-count');
      if (correctionsCount) {
        correctionsCount.textContent = counts.corrections;
      }
    }
  },
  
  /**
   * Mettre à jour le statut de l'API
   */
  updateApiStatus(isOnline = true) {
    const indicator = DOMUtils.select('.indicator');
    if (!indicator) {
      console.warn('Indicateur de statut API non trouvé');
      return;
    }
    
    const statusText = indicator.nextElementSibling;
    if (!statusText) {
      console.warn('Texte de statut API non trouvé');
      return;
    }
    
    if (isOnline) {
      DOMUtils.removeClass(indicator, 'indicator-offline');
      DOMUtils.addClass(indicator, 'indicator-online');
      statusText.textContent = 'En ligne';
    } else {
      DOMUtils.removeClass(indicator, 'indicator-online');
      DOMUtils.addClass(indicator, 'indicator-offline');
      statusText.textContent = 'Hors ligne';
    }
  }
};

// Ajouter les styles CSS pour la navigation
const navStyles = `
<style>
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  color: var(--gray-700);
  text-decoration: none;
  transition: all var(--transition-fast);
  font-weight: 500;
}

.nav-item:hover {
  background-color: var(--gray-100);
  color: var(--gray-900);
}

.nav-item-active {
  background-color: var(--primary-light);
  color: var(--primary-color);
}

.nav-badge {
  margin-left: auto;
  background-color: var(--gray-200);
  color: var(--gray-600);
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border-radius: 1rem;
  min-width: 1.5rem;
  text-align: center;
}

.nav-item-active .nav-badge {
  background-color: var(--primary-color);
  color: var(--white);
}

.nav-separator {
  height: 1px;
  background-color: var(--gray-200);
  margin: 1rem 0;
}

.nav-section {
  margin: 1.5rem 0;
}

.nav-section-title {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--gray-500);
  margin-bottom: 0.5rem;
  padding: 0 1rem;
}
</style>
`;

// Injecter les styles
document.head.insertAdjacentHTML('beforeend', navStyles);

// Export global
window.SidebarComponent = SidebarComponent;
