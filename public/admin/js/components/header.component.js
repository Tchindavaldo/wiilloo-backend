/**
 * Composant Header pour l'interface d'administration
 */
const HeaderComponent = {
  
  /**
   * Initialiser le header
   */
  init() {
    this.render();
    this.bindEvents();
  },
  
  /**
   * Rendre le header
   */
  render() {
    const headerElement = DOMUtils.select('#header');
    if (!headerElement) return;
    
    const headerHTML = `
      <div class="flex items-center gap-4">
        <!-- Logo et titre -->
        <div class="flex items-center gap-3">
          <button id="sidebar-toggle" class="btn btn-secondary btn-sm lg:hidden">
            <i class="fas fa-bars"></i>
          </button>
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-primary-color rounded-lg flex items-center justify-center">
              <i class="fas fa-graduation-cap text-white text-sm"></i>
            </div>
            <h1 class="text-xl font-bold text-gray-900">Wiilloo Admin</h1>
          </div>
        </div>
      </div>
      
      <div class="flex items-center gap-4">
        <!-- Barre de recherche globale -->
        <div class="relative hidden md:block">
          <input 
            type="text" 
            id="global-search" 
            placeholder="Rechercher une épreuve..." 
            class="form-input w-80 pl-10 pr-4"
          >
          <div class="absolute left-3 top-1/2 transform -translate-y-1/2">
            <i class="fas fa-search text-gray-400"></i>
          </div>
        </div>
        
        <!-- Notifications -->
        <button id="notifications-btn" class="btn btn-secondary btn-sm relative">
          <i class="fas fa-bell"></i>
          <span id="notification-badge" class="absolute -top-1 -right-1 bg-error-color text-white text-xs rounded-full w-5 h-5 flex items-center justify-center hidden">
            0
          </span>
        </button>
        
        <!-- Menu utilisateur -->
        <div class="relative">
          <button id="user-menu-btn" class="flex items-center gap-2 btn btn-secondary">
            <div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <i class="fas fa-user text-gray-600"></i>
            </div>
            <span class="hidden sm:inline">Admin</span>
            <i class="fas fa-chevron-down text-xs"></i>
          </button>
          
          <div id="user-menu" class="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 hidden z-50">
            <div class="py-2">
              <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <i class="fas fa-user-cog mr-2"></i>
                Profil
              </a>
              <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                <i class="fas fa-cog mr-2"></i>
                Paramètres
              </a>
              <hr class="my-1">
              <button id="logout-btn" class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                <i class="fas fa-sign-out-alt mr-2"></i>
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    
    DOMUtils.setHTML(headerElement, headerHTML);
  },
  
  /**
   * Lier les événements
   */
  bindEvents() {
    // Toggle sidebar mobile
    const sidebarToggle = DOMUtils.select('#sidebar-toggle');
    if (sidebarToggle) {
      DOMUtils.on(sidebarToggle, 'click', () => {
        const sidebar = DOMUtils.select('#sidebar');
        DOMUtils.toggleClass(sidebar, 'open');
      });
    }
    
    // Recherche globale
    const globalSearch = DOMUtils.select('#global-search');
    if (globalSearch) {
      const debouncedSearch = DOMUtils.debounce((e) => {
        this.handleGlobalSearch(e.target.value);
      }, 300);
      
      DOMUtils.on(globalSearch, 'input', debouncedSearch);
      DOMUtils.on(globalSearch, 'keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleGlobalSearch(e.target.value);
        }
      });
    }
    
    // Menu utilisateur
    const userMenuBtn = DOMUtils.select('#user-menu-btn');
    const userMenu = DOMUtils.select('#user-menu');
    
    if (userMenuBtn && userMenu) {
      DOMUtils.on(userMenuBtn, 'click', (e) => {
        e.stopPropagation();
        DOMUtils.toggleClass(userMenu, 'hidden');
      });
      
      // Fermer le menu en cliquant ailleurs
      DOMUtils.on(document, 'click', () => {
        DOMUtils.addClass(userMenu, 'hidden');
      });
    }
    
    // Notifications
    const notificationsBtn = DOMUtils.select('#notifications-btn');
    if (notificationsBtn) {
      DOMUtils.on(notificationsBtn, 'click', () => {
        this.showNotifications();
      });
    }
    
    // Déconnexion
    const logoutBtn = DOMUtils.select('#logout-btn');
    if (logoutBtn) {
      DOMUtils.on(logoutBtn, 'click', () => {
        this.handleLogout();
      });
    }
  },
  
  /**
   * Gérer la recherche globale
   */
  async handleGlobalSearch(query) {
    if (!query.trim()) return;
    
    try {
      // Naviguer vers la page des épreuves avec la recherche
      if (window.Router) {
        Router.navigate('epreuves', { search: query });
      }
    } catch (error) {
      console.error('Erreur recherche globale:', error);
    }
  },
  
  /**
   * Afficher les notifications
   */
  showNotifications() {
    if (window.NotificationService) {
      NotificationService.info('Aucune nouvelle notification');
    }
  },
  
  /**
   * Gérer la déconnexion
   */
  handleLogout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      ApiService.setAuthToken(null);
      window.location.reload();
    }
  },
  
  /**
   * Mettre à jour le badge de notifications
   */
  updateNotificationBadge(count) {
    const badge = DOMUtils.select('#notification-badge');
    if (badge) {
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        DOMUtils.removeClass(badge, 'hidden');
      } else {
        DOMUtils.addClass(badge, 'hidden');
      }
    }
  },
  
  /**
   * Mettre à jour la barre de recherche
   */
  setSearchValue(value) {
    const searchInput = DOMUtils.select('#global-search');
    if (searchInput) {
      searchInput.value = value || '';
    }
  }
};

// Export global
window.HeaderComponent = HeaderComponent;
