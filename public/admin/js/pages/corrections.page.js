/**
 * Page Corrections - Gestion des corrections
 */
const CorrectionsPage = {
  
  currentFilters: { status: 'active' },
  currentSort: 'date_desc',
  currentCursor: 0,
  selectedIds: [],
  
  /**
   * Initialiser la page corrections
   */
  async init(options = {}) {
    this.currentFilters = options.filters || { status: 'active' };
    await this.render();
    await this.loadCorrections();
    this.bindEvents();
  },
  
  /**
   * Rendre la page
   */
  async render() {
    const content = `
      <div class="space-y-6">
        <!-- En-tête avec actions -->
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Gestion des Corrections</h1>
            <p class="text-gray-600">Gérer et organiser les corrections d'épreuves</p>
          </div>
          <div class="flex gap-2">
            <button id="create-correction" class="btn btn-primary">
              <i class="fas fa-plus"></i>
              Nouvelle Correction
            </button>
          </div>
        </div>
        
        <!-- Filtres et recherche -->
        <div class="card">
          <div class="card-body">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <!-- Recherche -->
              <div>
                <label class="form-label">Recherche</label>
                <input 
                  type="text" 
                  id="search-input" 
                  class="form-input" 
                  placeholder="Épreuve, correcteur..."
                  value="${this.currentFilters.search || ''}"
                >
              </div>
              
              <!-- Niveau de qualité -->
              <div>
                <label class="form-label">Niveau de qualité</label>
                <select id="quality-filter" class="form-input form-select">
                  <option value="">Tous les niveaux</option>
                  ${API_CONFIG.FILTERS.QUALITY_LEVELS.map(q => 
                    `<option value="${q.value}" ${this.currentFilters.qualityLevel === q.value ? 'selected' : ''}>${q.label}</option>`
                  ).join('')}
                </select>
              </div>
              
              <!-- Correcteur -->
              <div>
                <label class="form-label">Correcteur</label>
                <input 
                  type="text" 
                  id="correcteur-filter" 
                  class="form-input" 
                  placeholder="Nom du correcteur"
                  value="${this.currentFilters.correcteurId || ''}"
                >
              </div>
              
              <!-- Statut -->
              <div>
                <label class="form-label">Statut</label>
                <select id="status-filter" class="form-input form-select">
                  ${API_CONFIG.FILTERS.STATUTS.map(s => 
                    `<option value="${s.value}" ${this.currentFilters.status === s.value ? 'selected' : ''}>${s.label}</option>`
                  ).join('')}
                </select>
              </div>
            </div>
            
            <div class="flex items-center justify-between pt-4 border-t">
              <button id="reset-filters" class="btn btn-secondary btn-sm">
                <i class="fas fa-times"></i>
                Réinitialiser
              </button>
              <button id="apply-filters" class="btn btn-primary btn-sm">
                <i class="fas fa-search"></i>
                Appliquer les filtres
              </button>
            </div>
          </div>
        </div>
        
        <!-- Actions en lot -->
        <div id="bulk-actions" class="card hidden">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <span class="text-sm text-gray-600">
                <span id="selected-count">0</span> correction(s) sélectionnée(s)
              </span>
              <div class="flex gap-2">
                <button id="bulk-archive" class="btn btn-warning btn-sm">
                  <i class="fas fa-archive"></i>
                  Archiver
                </button>
                <button id="bulk-delete" class="btn btn-danger btn-sm">
                  <i class="fas fa-trash"></i>
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Tableau des corrections -->
        <div class="card">
          <div class="card-header">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold">Liste des Corrections</h3>
              <div class="flex items-center gap-2">
                <select id="sort-select" class="form-input form-select text-sm">
                  <option value="date_desc">Plus récentes</option>
                  <option value="date_asc">Plus anciennes</option>
                  <option value="qualityLevel_desc">Meilleure qualité</option>
                  <option value="downloadCount_desc">Plus téléchargées</option>
                </select>
              </div>
            </div>
          </div>
          <div class="card-body p-0">
            <div id="corrections-table"></div>
          </div>
        </div>
      </div>
    `;
    
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, content);
  },
  
  /**
   * Charger les corrections
   */
  async loadCorrections() {
    try {
      const tableContainer = DOMUtils.select('#corrections-table');
      
      // Afficher le loader
      DOMUtils.setHTML(tableContainer, `
        <div class="flex items-center justify-center py-12">
          <div class="text-center">
            <div class="spinner mb-2"></div>
            <p class="text-gray-500">Chargement des corrections...</p>
          </div>
        </div>
      `);
      
      // Préparer les options de requête
      const options = {
        cursor: this.currentCursor,
        limit: 18,
        sort: this.currentSort,
        ...this.currentFilters
      };
      
      // Récupérer les corrections
      const response = await CorrectionService.getCorrections(options);
      
      if (response.success) {
        this.renderCorrectionsTable(response.items, response.pagination);
      } else {
        throw new Error(response.message || 'Erreur lors du chargement');
      }
      
    } catch (error) {
      console.error('Erreur chargement corrections:', error);
      this.showError('Impossible de charger les corrections');
    }
  },
  
  /**
   * Rendre le tableau des corrections
   */
  renderCorrectionsTable(items, pagination) {
    const columns = [
      {
        key: 'epreuveTitle',
        label: 'Épreuve',
        render: (value, row) => `
          <div>
            <h4 class="font-medium text-gray-900">${FormatUtils.truncate(value || 'Sans titre', 40)}</h4>
            <p class="text-sm text-gray-500">${FormatUtils.truncate(row.commentaires || '', 60)}</p>
          </div>
        `
      },
      {
        key: 'qualityLevel',
        label: 'Qualité',
        render: (value) => FormatUtils.formatQualityLevel(value)
      },
      {
        key: 'correcteurNom',
        label: 'Correcteur',
        render: (value, row) => `
          <div>
            <p class="font-medium text-gray-900">${value || 'Inconnu'}</p>
            <p class="text-sm text-gray-500">${row.correcteurEmail || ''}</p>
          </div>
        `
      },
      {
        key: 'downloadCount',
        label: 'Téléchargements',
        align: 'center',
        render: (value) => FormatUtils.formatNumber(value || 0)
      },
      {
        key: 'createdAt',
        label: 'Créé le',
        render: (value) => FormatUtils.formatDate(value)
      },
      {
        key: 'status',
        label: 'Statut',
        render: (value) => FormatUtils.formatStatus(value)
      }
    ];
    
    const actions = [
      {
        key: 'view',
        label: 'Voir',
        icon: 'fas fa-eye',
        variant: 'secondary'
      },
      {
        key: 'edit',
        label: 'Modifier',
        icon: 'fas fa-edit',
        variant: 'primary'
      },
      {
        key: 'download',
        label: 'Télécharger',
        icon: 'fas fa-download',
        variant: 'success'
      },
      {
        key: 'archive',
        label: 'Archiver',
        icon: 'fas fa-archive',
        variant: 'warning',
        condition: (rowId) => {
          const row = items.find(item => item.id === rowId);
          return row && row.status === 'active';
        }
      },
      {
        key: 'delete',
        label: 'Supprimer',
        icon: 'fas fa-trash',
        variant: 'danger'
      }
    ];
    
    const tableId = TableComponent.create('#corrections-table', {
      columns,
      data: items || [],
      pagination,
      sortable: true,
      selectable: true,
      actions,
      emptyMessage: 'Aucune correction trouvée',
      onSort: (key, order) => {
        this.currentSort = `${key}_${order}`;
        this.currentCursor = 0;
        this.loadCorrections();
      },
      onSelect: (selectedIds) => {
        this.selectedIds = selectedIds;
        this.updateBulkActions();
      },
      onAction: (action, rowId) => {
        this.handleRowAction(action, rowId);
      }
    });
    
    // Lier les événements de pagination
    const table = DOMUtils.select(`#${tableId}`);
    if (table) {
      DOMUtils.on(table, 'pagination', (e) => {
        const { direction } = e.detail;
        if (direction === 'next' && pagination.nextCursor !== null) {
          this.currentCursor = pagination.nextCursor;
          this.loadCorrections();
        } else if (direction === 'prev' && this.currentCursor > 0) {
          this.currentCursor = Math.max(0, this.currentCursor - (pagination.limit || 18));
          this.loadCorrections();
        }
      });
    }
  },
  
  /**
   * Lier les événements
   */
  bindEvents() {
    // Recherche avec debounce
    const searchInput = DOMUtils.select('#search-input');
    if (searchInput) {
      const debouncedSearch = DOMUtils.debounce(() => {
        this.applyFilters();
      }, 500);
      
      DOMUtils.on(searchInput, 'input', debouncedSearch);
    }
    
    // Appliquer les filtres
    const applyBtn = DOMUtils.select('#apply-filters');
    if (applyBtn) {
      DOMUtils.on(applyBtn, 'click', () => {
        this.applyFilters();
      });
    }
    
    // Réinitialiser les filtres
    const resetBtn = DOMUtils.select('#reset-filters');
    if (resetBtn) {
      DOMUtils.on(resetBtn, 'click', () => {
        this.resetFilters();
      });
    }
    
    // Tri
    const sortSelect = DOMUtils.select('#sort-select');
    if (sortSelect) {
      DOMUtils.on(sortSelect, 'change', (e) => {
        this.currentSort = e.target.value;
        this.currentCursor = 0;
        this.loadCorrections();
      });
    }
    
    // Créer une correction
    const createBtn = DOMUtils.select('#create-correction');
    if (createBtn) {
      DOMUtils.on(createBtn, 'click', () => {
        this.showCreateModal();
      });
    }
    
    // Actions en lot
    const bulkArchive = DOMUtils.select('#bulk-archive');
    const bulkDelete = DOMUtils.select('#bulk-delete');
    
    if (bulkArchive) {
      DOMUtils.on(bulkArchive, 'click', () => {
        this.handleBulkAction('archive');
      });
    }
    
    if (bulkDelete) {
      DOMUtils.on(bulkDelete, 'click', () => {
        this.handleBulkAction('delete');
      });
    }
  },
  
  /**
   * Appliquer les filtres
   */
  applyFilters() {
    this.currentFilters = {
      search: DOMUtils.select('#search-input')?.value || '',
      qualityLevel: DOMUtils.select('#quality-filter')?.value || '',
      correcteurId: DOMUtils.select('#correcteur-filter')?.value || '',
      status: DOMUtils.select('#status-filter')?.value || 'active'
    };
    
    this.currentCursor = 0;
    this.loadCorrections();
  },
  
  /**
   * Réinitialiser les filtres
   */
  resetFilters() {
    this.currentFilters = { status: 'active' };
    this.currentCursor = 0;
    
    // Réinitialiser les champs
    DOMUtils.select('#search-input').value = '';
    DOMUtils.select('#quality-filter').value = '';
    DOMUtils.select('#correcteur-filter').value = '';
    DOMUtils.select('#status-filter').value = 'active';
    
    this.loadCorrections();
  },
  
  /**
   * Gérer les actions sur les lignes
   */
  async handleRowAction(action, rowId) {
    try {
      switch (action) {
        case 'view':
          this.viewCorrection(rowId);
          break;
        case 'edit':
          this.editCorrection(rowId);
          break;
        case 'download':
          await this.downloadCorrection(rowId);
          break;
        case 'archive':
          await this.archiveCorrection(rowId);
          break;
        case 'delete':
          await this.deleteCorrection(rowId);
          break;
      }
    } catch (error) {
      console.error('Erreur action:', error);
      this.showError('Erreur lors de l\'exécution de l\'action');
    }
  },
  
  /**
   * Afficher les détails d'une correction
   */
  viewCorrection(id) {
    if (window.NotificationService) {
      NotificationService.info('Vue détaillée en cours de développement');
    }
  },
  
  /**
   * Modifier une correction
   */
  editCorrection(id) {
    if (window.NotificationService) {
      NotificationService.info('Édition en cours de développement');
    }
  },
  
  /**
   * Télécharger une correction
   */
  async downloadCorrection(id) {
    try {
      // TODO: Implémenter le téléchargement
      if (window.NotificationService) {
        NotificationService.info('Téléchargement en cours de développement');
      }
    } catch (error) {
      this.showError('Erreur lors du téléchargement');
    }
  },
  
  /**
   * Archiver une correction
   */
  async archiveCorrection(id) {
    const confirmed = await ModalComponent.confirm({
      title: 'Archiver la correction',
      message: 'Êtes-vous sûr de vouloir archiver cette correction ?'
    });
    
    if (confirmed) {
      try {
        const result = await CorrectionService.archiveCorrection(id);
        if (result.success) {
          if (window.NotificationService) {
            NotificationService.success('Correction archivée');
          }
          this.loadCorrections();
        }
      } catch (error) {
        this.showError('Erreur lors de l\'archivage');
      }
    }
  },
  
  /**
   * Supprimer une correction
   */
  async deleteCorrection(id) {
    const confirmed = await ModalComponent.confirm({
      title: 'Supprimer la correction',
      message: 'Êtes-vous sûr de vouloir supprimer définitivement cette correction ?',
      confirmText: 'Supprimer',
      cancelText: 'Annuler'
    });
    
    if (confirmed) {
      try {
        const result = await CorrectionService.deleteCorrection(id);
        if (result.success) {
          if (window.NotificationService) {
            NotificationService.success('Correction supprimée');
          }
          this.loadCorrections();
        }
      } catch (error) {
        this.showError('Erreur lors de la suppression');
      }
    }
  },
  
  /**
   * Afficher la modale de création
   */
  showCreateModal() {
    const fields = [
      { name: 'epreuveId', label: 'ID de l\'épreuve', type: 'text', required: true },
      { 
        name: 'qualityLevel', 
        label: 'Niveau de qualité', 
        type: 'select', 
        required: true,
        options: API_CONFIG.FILTERS.QUALITY_LEVELS
      },
      { name: 'correcteurNom', label: 'Nom du correcteur', type: 'text', required: true },
      { name: 'correcteurEmail', label: 'Email du correcteur', type: 'email', required: true },
      { name: 'commentaires', label: 'Commentaires', type: 'textarea' }
    ];
    
    ModalComponent.form({
      title: 'Créer une nouvelle correction',
      fields,
      onSubmit: async (data) => {
        try {
          const result = await CorrectionService.createCorrection(data);
          if (result.success) {
            if (window.NotificationService) {
              NotificationService.success('Correction créée avec succès');
            }
            this.loadCorrections();
          }
        } catch (error) {
          this.showError('Erreur lors de la création');
        }
      }
    });
  },
  
  /**
   * Mettre à jour les actions en lot
   */
  updateBulkActions() {
    const bulkActions = DOMUtils.select('#bulk-actions');
    const selectedCount = DOMUtils.select('#selected-count');
    
    if (bulkActions && selectedCount) {
      selectedCount.textContent = this.selectedIds.length;
      
      if (this.selectedIds.length > 0) {
        DOMUtils.removeClass(bulkActions, 'hidden');
      } else {
        DOMUtils.addClass(bulkActions, 'hidden');
      }
    }
  },
  
  /**
   * Gérer les actions en lot
   */
  async handleBulkAction(action) {
    if (this.selectedIds.length === 0) return;
    
    const actionText = action === 'archive' ? 'archiver' : 'supprimer';
    const confirmed = await ModalComponent.confirm({
      title: `${FormatUtils.capitalize(actionText)} les corrections`,
      message: `Êtes-vous sûr de vouloir ${actionText} ${this.selectedIds.length} correction(s) ?`
    });
    
    if (confirmed) {
      try {
        const promises = this.selectedIds.map(id => {
          return action === 'archive' 
            ? CorrectionService.archiveCorrection(id)
            : CorrectionService.deleteCorrection(id);
        });
        
        await Promise.all(promises);
        
        if (window.NotificationService) {
          NotificationService.success(`${this.selectedIds.length} correction(s) ${actionText}ée(s)`);
        }
        
        this.selectedIds = [];
        this.updateBulkActions();
        this.loadCorrections();
        
      } catch (error) {
        this.showError(`Erreur lors de l'${actionText}age en lot`);
      }
    }
  },
  
  /**
   * Afficher une erreur
   */
  showError(message) {
    if (window.NotificationService) {
      NotificationService.error(message);
    }
  }
};

// Export global
window.CorrectionsPage = CorrectionsPage;
