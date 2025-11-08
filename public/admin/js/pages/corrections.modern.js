/**
 * ✅ Page Corrections Futuriste
 */
const CorrectionsPage = {
  
  filters: {
    search: '',
    qualityLevel: '',
    epreuveId: ''
  },
  
  pagination: {
    cursor: 0,
    limit: 12
  },
  
  async init() {
    console.log('✅ Chargement Page Corrections...');
    await this.render();
    await this.loadCorrections();
    this.attachEvents();
  },
  
  async render() {
    const content = DOMUtils.select('#page-content');
    
    DOMUtils.setHTML(content, `
      <div class="corrections-container">
        <!-- Header -->
        <div class="page-header">
          <div>
            <h1 class="gradient-text">Gestion des Corrections</h1>
            <p class="page-subtitle">Gérez et validez les corrections des épreuves</p>
          </div>
          <button class="btn btn-primary btn-glow" onclick="CorrectionsPage.showUploadModal()">
            <i class="fas fa-upload"></i>
            Ajouter Correction
          </button>
        </div>

        <!-- Filtres -->
        <div class="filters-section card">
          <div class="filters-grid-corrections">
            <div class="filter-item">
              <i class="fas fa-search"></i>
              <input type="text" 
                     id="searchInput" 
                     placeholder="Rechercher une correction..." 
                     class="filter-input">
            </div>
            
            <select id="qualityFilter" class="filter-select">
              <option value="">Tous les niveaux</option>
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
              <option value="excellence">Excellence</option>
            </select>
            
            <button class="btn-icon" onclick="CorrectionsPage.resetFilters()" title="Réinitialiser">
              <i class="fas fa-redo"></i>
            </button>
          </div>
        </div>

        <!-- Stats Rapides -->
        <div class="quick-stats grid grid-cols-4 gap-4">
          <div class="stat-mini card">
            <i class="fas fa-check-circle green-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Total</div>
            </div>
          </div>
          <div class="stat-mini card">
            <i class="fas fa-star orange-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Excellence</div>
            </div>
          </div>
          <div class="stat-mini card">
            <i class="fas fa-crown purple-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Premium</div>
            </div>
          </div>
          <div class="stat-mini card">
            <i class="fas fa-user blue-glow"></i>
            <div>
              <div class="stat-mini-value">0</div>
              <div class="stat-mini-label">Correcteurs</div>
            </div>
          </div>
        </div>

        <!-- Liste des Corrections -->
        <div id="correctionsGrid" class="corrections-grid">
          <!-- Les corrections seront chargées ici -->
        </div>

        <!-- Pagination -->
        <div id="paginationContainer" class="pagination-container">
          <!-- Pagination sera ajoutée ici -->
        </div>
      </div>
    `);
    
    this.addStyles();
  },
  
  async loadCorrections() {
    const grid = DOMUtils.select('#correctionsGrid');
    
    // Loader
    DOMUtils.setHTML(grid, `
      <div class="loading-state">
        <div class="modern-loader"></div>
        <p>Chargement des corrections...</p>
      </div>
    `);
    
    try {
      const params = new URLSearchParams({
        cursor: this.pagination.cursor,
        limit: this.pagination.limit,
        ...this.filters
      });
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/corrections?${params}`);
      const data = await response.json();
      
      console.log('API Response Corrections:', data);
      
      if (data.success) {
        // Extraire les corrections de la structure
        let corrections = [];
        
        if (data.items && Array.isArray(data.items)) {
          // Structure groupée
          data.items.forEach(group => {
            if (group.corrections && Array.isArray(group.corrections)) {
              corrections = corrections.concat(group.corrections.filter(c => c !== null));
            }
          });
        } else if (data.data && Array.isArray(data.data)) {
          // Structure plate
          corrections = data.data;
        }
        
        this.renderCorrections(corrections);
        this.updateStats(data);
      } else {
        throw new Error(data.message || 'Erreur chargement données');
      }
      
    } catch (error) {
      console.error('Erreur:', error);
      DOMUtils.setHTML(grid, `
        <div class="error-state">
          <i class="fas fa-exclamation-triangle"></i>
          <p>Impossible de charger les corrections</p>
          <button class="btn btn-primary" onclick="CorrectionsPage.loadCorrections()">
            Réessayer
          </button>
        </div>
      `);
    }
  },
  
  renderCorrections(corrections) {
    const grid = DOMUtils.select('#correctionsGrid');
    
    if (!corrections || corrections.length === 0) {
      DOMUtils.setHTML(grid, `
        <div class="empty-state">
          <i class="fas fa-inbox"></i>
          <h3>Aucune correction trouvée</h3>
          <p>Commencez par ajouter une nouvelle correction</p>
          <button class="btn btn-primary" onclick="CorrectionsPage.showUploadModal()">
            <i class="fas fa-plus"></i>
            Ajouter une correction
          </button>
        </div>
      `);
      return;
    }
    
    const qualityColors = {
      'standard': 'blue',
      'premium': 'purple',
      'excellence': 'orange'
    };
    
    const html = corrections.map(correction => {
      const color = qualityColors[correction.qualityLevel] || 'blue';
      return `
        <div class="correction-card card" data-id="${correction._id}">
          <div class="correction-header">
            <div class="correction-quality ${color}-badge">
              ${correction.qualityLevel || 'Standard'}
            </div>
            <div class="correction-actions">
              <button class="btn-icon" onclick="CorrectionsPage.downloadCorrection('${correction._id}')">
                <i class="fas fa-download"></i>
              </button>
              <button class="btn-icon" onclick="CorrectionsPage.editCorrection('${correction._id}')">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn-icon" onclick="CorrectionsPage.deleteCorrection('${correction._id}')">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          
          <div class="correction-content">
            <h3 class="correction-title">Correction #${correction._id.substring(0, 8)}</h3>
            <div class="correction-meta">
              <span><i class="fas fa-file-alt"></i> Épreuve: ${correction.epreuveId?.substring(0, 8) || 'N/A'}</span>
            </div>
            <div class="correction-meta">
              <span><i class="fas fa-user"></i> ${correction.correcteurId?.name || 'Correcteur inconnu'}</span>
            </div>
            <div class="correction-meta">
              <span><i class="fas fa-calendar"></i> ${correction.annee || 'N/A'}</span>
              <span><i class="fas fa-download"></i> ${correction.downloadCount || 0} téléch.</span>
            </div>
          </div>
          
          <div class="correction-footer">
            <div class="correction-files">
              <i class="fas fa-file"></i>
              ${correction.fichiers?.length || 0} fichier(s)
            </div>
            <button class="btn-link" onclick="CorrectionsPage.viewCorrection('${correction._id}')">
              Voir détails <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');
    
    DOMUtils.setHTML(grid, html);
  },
  
  updateStats(data) {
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
          this.loadCorrections();
        }, 500);
      });
    }
    
    // Filtre qualité
    const qualityFilter = DOMUtils.select('#qualityFilter');
    if (qualityFilter) {
      qualityFilter.addEventListener('change', (e) => {
        this.filters.qualityLevel = e.target.value;
        this.loadCorrections();
      });
    }
  },
  
  resetFilters() {
    this.filters = {
      search: '',
      qualityLevel: '',
      epreuveId: ''
    };
    
    DOMUtils.select('#searchInput').value = '';
    const qualityFilter = DOMUtils.select('#qualityFilter');
    if (qualityFilter) qualityFilter.value = '';
    
    this.loadCorrections();
  },
  
  showUploadModal() {
    if (window.ModalComponent) {
      ModalComponent.showCorrectionForm();
    }
  },
  
  viewCorrection(id) {
    console.log('View correction:', id);
    if (window.NotificationService) {
      NotificationService.info('Détails de la correction - En développement');
    }
  },
  
  editCorrection(id) {
    console.log('Edit correction:', id);
    if (window.NotificationService) {
      NotificationService.info('Édition - En développement');
    }
  },
  
  deleteCorrection(id) {
    console.log('Delete correction:', id);
    if (window.NotificationService) {
      NotificationService.warning('Suppression - En développement');
    }
  },
  
  downloadCorrection(id) {
    console.log('Download correction:', id);
    if (window.NotificationService) {
      NotificationService.success('Téléchargement démarré...');
    }
  },
  
  addStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .filters-grid-corrections {
        display: grid;
        grid-template-columns: 2fr 1fr auto;
        gap: 1rem;
        align-items: center;
      }
      
      .corrections-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
      }
      
      .correction-card {
        padding: 0;
        overflow: hidden;
        transition: all 0.3s;
      }
      
      .correction-card:hover {
        transform: translateY(-4px);
      }
      
      .correction-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        background: rgba(16, 185, 129, 0.05);
        border-bottom: 1px solid var(--border);
      }
      
      .correction-quality {
        padding: 0.375rem 0.75rem;
        color: white;
        font-size: 0.75rem;
        font-weight: 600;
        border-radius: 8px;
        text-transform: uppercase;
      }
      
      .blue-badge {
        background: linear-gradient(135deg, #3b82f6, #06b6d4);
      }
      
      .purple-badge {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
      }
      
      .orange-badge {
        background: linear-gradient(135deg, #f59e0b, #f97316);
      }
      
      .correction-actions {
        display: flex;
        gap: 0.5rem;
      }
      
      .correction-content {
        padding: 1.5rem;
      }
      
      .correction-title {
        font-size: 1.125rem;
        font-weight: 600;
        margin-bottom: 1rem;
        color: var(--text);
      }
      
      .correction-meta {
        display: flex;
        gap: 1rem;
        font-size: 0.875rem;
        color: var(--text-dim);
        margin-bottom: 0.5rem;
      }
      
      .correction-meta i {
        margin-right: 0.25rem;
        color: #10b981;
      }
      
      .correction-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem 1.5rem;
        border-top: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.02);
      }
      
      .correction-files {
        font-size: 0.875rem;
        color: var(--text-dim);
      }
      
      .correction-files i {
        color: #6366f1;
        margin-right: 0.25rem;
      }
      
      @media (max-width: 1024px) {
        .filters-grid-corrections {
          grid-template-columns: 1fr;
        }
        
        .corrections-grid {
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        }
      }
    `;
    document.head.appendChild(style);
  }
};

window.CorrectionsPage = CorrectionsPage;
