/**
 * 📚 Page Épreuves Futuriste
 */
const EpreuvesPage = {
  
  filters: {
    search: '',
    categorie: '',
    matiere: '',
    niveau: '',
    annee: '',
    groupBy: 'schoolName'  // Grouper par école par défaut
  },
  
  pagination: {
    cursor: 0,
    limit: 12
  },
  
  async init() {
    console.log('📚 Chargement Page Épreuves...');
    await this.render();
    await this.loadEpreuves();
    this.attachEvents();
  },
  
  async render() {
    const content = DOMUtils.select('#page-content');
    
    DOMUtils.setHTML(content, `
      <div class="epreuves-container">
        <!-- Header -->
        <div class="page-header">
          <div>
            <h1 class="gradient-text">Gestion des Épreuves</h1>
            <p class="page-subtitle">Gérez et organisez toutes vos épreuves</p>
          </div>
          <button class="btn btn-primary btn-glow" onclick="EpreuvesPage.showCreateModal()">
            <i class="fas fa-plus"></i>
            Nouvelle Épreuve
          </button>
        </div>

        <!-- Filtres Modernes -->
        <div class="filters-section card">
          <div class="filters-grid">
            <div class="filter-item">
              <i class="fas fa-search"></i>
              <input type="text" 
                     id="searchInput" 
                     placeholder="Rechercher une épreuve..." 
                     class="filter-input">
            </div>
            
            <select id="categorieFilter" class="filter-select">
              <option value="">Toutes les catégories</option>
              <option value="Mathématiques">Mathématiques</option>
              <option value="Physique">Physique</option>
              <option value="SVT">SVT</option>
              <option value="Français">Français</option>
            </select>
            
            <select id="niveauFilter" class="filter-select">
              <option value="">Tous les niveaux</option>
              <option value="6ème">6ème</option>
              <option value="5ème">5ème</option>
              <option value="4ème">4ème</option>
              <option value="3ème">3ème</option>
              <option value="Seconde">Seconde</option>
              <option value="Première">Première</option>
              <option value="Terminale">Terminale</option>
            </select>
            
            <select id="anneeFilter" class="filter-select">
              <option value="">Toutes les années</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
            </select>
            
            <select id="groupByFilter" class="filter-select">
              <option value="">Sans groupement</option>
              <option value="schoolName">Par École</option>
              <option value="matiere">Par Matière</option>
              <option value="niveau">Par Niveau</option>
            </select>
            
            <button class="btn-icon" onclick="EpreuvesPage.resetFilters()" title="Réinitialiser">
              <i class="fas fa-redo"></i>
            </button>
          </div>
        </div>

        <!-- Stats Rapides -->
        <div class="quick-stats grid grid-cols-4 gap-4">
          <div class="stat-mini card">
            <i class="fas fa-file-alt purple-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Total</div>
            </div>
          </div>
          <div class="stat-mini card">
            <i class="fas fa-calendar-day blue-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Cette semaine</div>
            </div>
          </div>
          <div class="stat-mini card">
            <i class="fas fa-download green-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Téléchargements</div>
            </div>
          </div>
          <div class="stat-mini card">
            <i class="fas fa-star orange-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Populaires</div>
            </div>
          </div>
        </div>

        <!-- Liste des Épreuves -->
        <div id="epreuvesGrid" class="epreuves-grid">
          <!-- Les épreuves seront chargées ici -->
        </div>

        <!-- Pagination -->
        <div id="paginationContainer" class="pagination-container">
          <!-- Pagination sera ajoutée ici -->
        </div>
      </div>
    `);
    
    this.addStyles();
  },
  
  async loadEpreuves() {
    const grid = DOMUtils.select('#epreuvesGrid');
    
    // Loader
    DOMUtils.setHTML(grid, `
      <div class="loading-state">
        <div class="modern-loader"></div>
        <p>Chargement des épreuves...</p>
      </div>
    `);
    
    try {
      // Construire les paramètres selon le mode (groupé ou normal)
      const baseParams = {
        cursor: this.pagination.cursor,
        ...this.filters
      };
      
      // Si mode groupé, utiliser groupsLimit et itemsPerGroup au lieu de limit
      if (this.filters.groupBy) {
        baseParams.itemsPerGroup = 4;   // Nombre d'épreuves par groupe
        baseParams.groupsLimit = 18;    // Nombre de groupes à afficher
      } else {
        baseParams.limit = this.pagination.limit;  // Mode normal : liste plate
      }
      
      const params = new URLSearchParams(baseParams);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/epreuves?${params}`);
      const data = await response.json();
      
      console.log('API Response:', data);
      
      if (data.success) {
        // Extraire les épreuves de la structure groupée ou plate
        let epreuves = [];
        
        if (data.items && Array.isArray(data.items)) {
          // Structure groupée
          data.items.forEach(group => {
            if (group.epreuves && Array.isArray(group.epreuves)) {
              epreuves = epreuves.concat(group.epreuves.filter(e => e !== null));
            }
          });
        } else if (data.data && Array.isArray(data.data)) {
          // Structure plate
          epreuves = data.data;
        }
        
        this.renderEpreuves(epreuves);
        this.updateStats(data);
      } else {
        throw new Error(data.message || 'Erreur chargement données');
      }
      
    } catch (error) {
      console.error('Erreur:', error);
      DOMUtils.setHTML(grid, `
        <div class="error-state">
          <i class="fas fa-exclamation-triangle"></i>
          <p>Impossible de charger les épreuves</p>
          <button class="btn btn-primary" onclick="EpreuvesPage.loadEpreuves()">
            Réessayer
          </button>
        </div>
      `);
    }
  },
  
  renderEpreuves(epreuves) {
    const grid = DOMUtils.select('#epreuvesGrid');
    
    if (!epreuves || epreuves.length === 0) {
      DOMUtils.setHTML(grid, `
        <div class="empty-state">
          <i class="fas fa-inbox"></i>
          <h3>Aucune épreuve trouvée</h3>
          <p>Commencez par ajouter une nouvelle épreuve</p>
          <button class="btn btn-primary" onclick="EpreuvesPage.showCreateModal()">
            <i class="fas fa-plus"></i>
            Ajouter une épreuve
          </button>
        </div>
      `);
      return;
    }
    
    const html = epreuves.map(epreuve => `
      <div class="epreuve-card card" data-id="${epreuve._id}">
        <div class="epreuve-header">
          <div class="epreuve-badge">${epreuve.categorie || 'Général'}</div>
          <div class="epreuve-actions">
            <button class="btn-icon" onclick="EpreuvesPage.downloadEpreuve('${epreuve._id}')">
              <i class="fas fa-download"></i>
            </button>
            <button class="btn-icon" onclick="EpreuvesPage.editEpreuve('${epreuve._id}')">
              <i class="fas fa-edit"></i>
            </button>
            <button class="btn-icon" onclick="EpreuvesPage.deleteEpreuve('${epreuve._id}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        
        <div class="epreuve-content">
          <h3 class="epreuve-title">${epreuve.matiere || 'Sans titre'}</h3>
          <div class="epreuve-meta">
            <span><i class="fas fa-school"></i> ${epreuve.schoolName || 'N/A'}</span>
            <span><i class="fas fa-layer-group"></i> ${epreuve.niveau || 'N/A'}</span>
          </div>
          <div class="epreuve-meta">
            <span><i class="fas fa-calendar"></i> ${epreuve.annee || 'N/A'}</span>
            <span><i class="fas fa-download"></i> ${epreuve.downloadCount || 0} téléch.</span>
          </div>
        </div>
        
        <div class="epreuve-footer">
          <div class="epreuve-corrections">
            <i class="fas fa-check-circle"></i>
            ${epreuve.corrections?.length || 0} correction(s)
          </div>
          <button class="btn-link" onclick="EpreuvesPage.viewEpreuve('${epreuve._id}')">
            Voir détails <i class="fas fa-arrow-right"></i>
          </button>
        </div>
      </div>
    `).join('');
    
    DOMUtils.setHTML(grid, html);
  },
  
  updateStats(data) {
    // Mise à jour des stats rapides
    const stats = document.querySelectorAll('.stat-mini-value');
    if (stats[0]) {
      const total = data.pagination?.totalAvailable || data.total || 0;
      stats[0].textContent = total;
    }
  },
  
  attachEvents() {
    // Recherche avec debounce
    const searchInput = DOMUtils.select('#searchInput');
    if (searchInput) {
      let timeout;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          this.filters.search = e.target.value;
          this.loadEpreuves();
        }, 500);
      });
    }
    
    // Autres filtres
    ['categorie', 'niveau', 'annee', 'groupBy'].forEach(filter => {
      const select = DOMUtils.select(`#${filter}Filter`);
      if (select) {
        select.addEventListener('change', (e) => {
          this.filters[filter] = e.target.value;
          this.loadEpreuves();
        });
      }
    });
  },
  
  resetFilters() {
    this.filters = {
      search: '',
      categorie: '',
      matiere: '',
      niveau: '',
      annee: '',
      groupBy: ''
    };
    
    DOMUtils.select('#searchInput').value = '';
    ['categorie', 'niveau', 'annee', 'groupBy'].forEach(filter => {
      const select = DOMUtils.select(`#${filter}Filter`);
      if (select) select.value = '';
    });
    
    this.loadEpreuves();
  },
  
  showCreateModal() {
    if (window.ModalComponent) {
      ModalComponent.showEpreuveForm();
    }
  },
  
  viewEpreuve(id) {
    console.log('View epreuve:', id);
    if (window.NotificationService) {
      NotificationService.info('Détails de l\'épreuve - En développement');
    }
  },
  
  editEpreuve(id) {
    console.log('Edit epreuve:', id);
    if (window.NotificationService) {
      NotificationService.info('Édition - En développement');
    }
  },
  
  deleteEpreuve(id) {
    console.log('Delete epreuve:', id);
    if (window.NotificationService) {
      NotificationService.warning('Suppression - En développement');
    }
  },
  
  downloadEpreuve(id) {
    console.log('Download epreuve:', id);
    if (window.NotificationService) {
      NotificationService.success('Téléchargement démarré...');
    }
  },
  
  addStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 2rem;
      }
      
      .page-subtitle {
        color: var(--text-dim);
        margin-top: 0.5rem;
      }
      
      .filters-section {
        padding: 1.5rem;
        margin-bottom: 1.5rem;
      }
      
      .filters-grid {
        display: grid;
        grid-template-columns: 2fr repeat(4, 1fr) auto;
        gap: 1rem;
        align-items: center;
      }
      
      .filter-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 0.75rem 1rem;
        transition: all 0.2s;
      }
      
      .filter-item:focus-within {
        background: rgba(99, 102, 241, 0.05);
        border-color: rgba(99, 102, 241, 0.3);
        box-shadow: 0 0 15px rgba(99, 102, 241, 0.2);
      }
      
      .filter-item i {
        color: var(--text-dim);
      }
      
      .filter-input {
        flex: 1;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.9375rem;
        outline: none;
      }
      
      .filter-select {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 0.75rem 1rem;
        color: var(--text);
        font-size: 0.9375rem;
        cursor: pointer;
        transition: all 0.2s;
      }
      
      .filter-select:hover {
        background: rgba(255, 255, 255, 0.05);
      }
      
      .quick-stats {
        margin-bottom: 2rem;
      }
      
      .stat-mini {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
      }
      
      .stat-mini i {
        font-size: 1.5rem;
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 12px;
      }
      
      .stat-mini-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text);
      }
      
      .stat-mini-label {
        font-size: 0.75rem;
        color: var(--text-dim);
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
      
      .epreuves-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
      }
      
      .epreuve-card {
        padding: 0;
        overflow: hidden;
        transition: all 0.3s;
      }
      
      .epreuve-card:hover {
        transform: translateY(-4px);
      }
      
      .epreuve-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        background: rgba(99, 102, 241, 0.05);
        border-bottom: 1px solid var(--border);
      }
      
      .epreuve-badge {
        padding: 0.375rem 0.75rem;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
        font-size: 0.75rem;
        font-weight: 600;
        border-radius: 8px;
      }
      
      .epreuve-actions {
        display: flex;
        gap: 0.5rem;
      }
      
      .epreuve-content {
        padding: 1.5rem;
      }
      
      .epreuve-title {
        font-size: 1.125rem;
        font-weight: 600;
        margin-bottom: 1rem;
        color: var(--text);
      }
      
      .epreuve-meta {
        display: flex;
        gap: 1rem;
        font-size: 0.875rem;
        color: var(--text-dim);
        margin-bottom: 0.5rem;
      }
      
      .epreuve-meta i {
        margin-right: 0.25rem;
      }
      
      .epreuve-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        border-top: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.02);
      }
      
      .epreuve-corrections {
        font-size: 0.875rem;
        color: var(--text-dim);
      }
      
      .epreuve-corrections i {
        color: #10b981;
        margin-right: 0.25rem;
      }
      
      .btn-link {
        background: transparent;
        color: #6366f1;
        font-weight: 500;
        font-size: 0.875rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        transition: all 0.2s;
      }
      
      .btn-link:hover {
        color: #8b5cf6;
        gap: 0.75rem;
      }
      
      .loading-state, .error-state, .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem;
        color: var(--text-dim);
      }
      
      .loading-state i, .error-state i, .empty-state i {
        font-size: 3rem;
        margin-bottom: 1rem;
        opacity: 0.5;
      }
      
      @media (max-width: 1024px) {
        .filters-grid {
          grid-template-columns: 1fr;
        }
        
        .epreuves-grid {
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        }
      }
    `;
    document.head.appendChild(style);
  }
};

window.EpreuvesPage = EpreuvesPage;
