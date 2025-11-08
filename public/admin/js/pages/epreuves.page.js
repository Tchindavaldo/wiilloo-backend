/**
 * Page Épreuves - Gestion des épreuves
 */
const EpreuvesPage = {
  
  currentFilters: {},
  currentSort: 'date_desc',
  currentCursor: 0,
  selectedIds: [],
  
  /**
   * Initialiser la page épreuves
   */
  async init(options = {}) {
    this.currentFilters = options.filters || {};
    await this.render();
    await this.loadEpreuves();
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
            <h1 class="text-2xl font-bold text-gray-900">Gestion des Épreuves</h1>
            <p class="text-gray-600">Créer, modifier et organiser les épreuves</p>
          </div>
          <div class="flex gap-2">
            <button id="create-epreuve" class="btn btn-primary">
              <i class="fas fa-plus"></i>
              Nouvelle Épreuve
            </button>
          </div>
        </div>
        
        <!-- Filtres et recherche -->
        <div class="card">
          <div class="card-body">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <!-- Recherche -->
              <div>
                <label class="form-label">Recherche</label>
                <input 
                  type="text" 
                  id="search-input" 
                  class="form-input" 
                  placeholder="Titre, description, école..."
                  value="${this.currentFilters.search || ''}"
                >
              </div>
              
              <!-- Matière -->
              <div>
                <label class="form-label">Matière</label>
                <select id="matiere-filter" class="form-input form-select">
                  <option value="">Toutes les matières</option>
                  ${API_CONFIG.FILTERS.MATIERES.map(m => 
                    `<option value="${m}" ${this.currentFilters.matiere === m ? 'selected' : ''}>${m}</option>`
                  ).join('')}
                </select>
              </div>
              
              <!-- Niveau -->
              <div>
                <label class="form-label">Niveau</label>
                <select id="niveau-filter" class="form-input form-select">
                  <option value="">Tous les niveaux</option>
                  ${API_CONFIG.FILTERS.NIVEAUX.map(n => 
                    `<option value="${n}" ${this.currentFilters.niveau === n ? 'selected' : ''}>${n}</option>`
                  ).join('')}
                </select>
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
            
            <!-- Options de regroupement -->
            <div class="border-t pt-4">
              <div class="flex items-center gap-4 mb-3">
                <label class="flex items-center gap-2">
                  <input type="checkbox" id="enable-grouping" ${this.currentFilters.groupBy ? 'checked' : ''}>
                  <span class="font-medium">Regroupement dynamique</span>
                </label>
              </div>
              
              <div id="grouping-options" class="grid grid-cols-1 md:grid-cols-3 gap-4 ${!this.currentFilters.groupBy ? 'hidden' : ''}">
                <div>
                  <label class="form-label">Regrouper par</label>
                  <select id="group-by" class="form-input form-select">
                    <option value="">Sélectionner...</option>
                    <option value="schoolName" ${this.currentFilters.groupBy === 'schoolName' ? 'selected' : ''}>École</option>
                    <option value="matiere" ${this.currentFilters.groupBy === 'matiere' ? 'selected' : ''}>Matière</option>
                    <option value="niveau" ${this.currentFilters.groupBy === 'niveau' ? 'selected' : ''}>Niveau</option>
                    <option value="categorie" ${this.currentFilters.groupBy === 'categorie' ? 'selected' : ''}>Catégorie</option>
                    <option value="schoolName,matiere" ${this.currentFilters.groupBy === 'schoolName,matiere' ? 'selected' : ''}>École + Matière</option>
                  </select>
                </div>
                
                <div>
                  <label class="form-label">Éléments par groupe</label>
                  <select id="items-per-group" class="form-input form-select">
                    <option value="2">2</option>
                    <option value="4" ${(this.currentFilters.itemsPerGroup || 4) == 4 ? 'selected' : ''}>4</option>
                    <option value="6" ${this.currentFilters.itemsPerGroup == 6 ? 'selected' : ''}>6</option>
                    <option value="8" ${this.currentFilters.itemsPerGroup == 8 ? 'selected' : ''}>8</option>
                  </select>
                </div>
                
                <div>
                  <label class="form-label">Nombre de groupes</label>
                  <select id="groups-limit" class="form-input form-select">
                    <option value="6">6</option>
                    <option value="12">12</option>
                    <option value="18" ${(this.currentFilters.groupsLimit || 18) == 18 ? 'selected' : ''}>18</option>
                    <option value="24">24</option>
                  </select>
                </div>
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
                <span id="selected-count">0</span> épreuve(s) sélectionnée(s)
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
        
        <!-- Tableau des épreuves -->
        <div class="card">
          <div class="card-header">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold">Liste des Épreuves</h3>
              <div class="flex items-center gap-2">
                <select id="sort-select" class="form-input form-select text-sm">
                  <option value="date_desc">Plus récentes</option>
                  <option value="date_asc">Plus anciennes</option>
                  <option value="titre_asc">Titre A-Z</option>
                  <option value="titre_desc">Titre Z-A</option>
                  <option value="downloadCount_desc">Plus téléchargées</option>
                </select>
              </div>
            </div>
          </div>
          <div class="card-body p-0">
            <div id="epreuves-table"></div>
          </div>
        </div>
      </div>
    `;
    
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, content);
  },
  
  /**
   * Charger les épreuves
   */
  async loadEpreuves() {
    try {
      const tableContainer = DOMUtils.select('#epreuves-table');
      
      // Afficher le loader
      DOMUtils.setHTML(tableContainer, `
        <div class="flex items-center justify-center py-12">
          <div class="text-center">
            <div class="spinner mb-2"></div>
            <p class="text-gray-500">Chargement des épreuves...</p>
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
      
      // Récupérer les épreuves
      const response = await EpreuveService.getEpreuves(options);
      
      if (response.success) {
        this.renderEpreuvesTable(response.items, response.pagination);
      } else {
        throw new Error(response.message || 'Erreur lors du chargement');
      }
      
    } catch (error) {
      console.error('Erreur chargement épreuves:', error);
      this.showError('Impossible de charger les épreuves');
    }
  },
  
  /**
   * Rendre le tableau des épreuves
   */
  renderEpreuvesTable(items, pagination) {
    const columns = [
      {
        key: 'titre',
        label: 'Titre',
        render: (value, row) => `
          <div>
            <h4 class="font-medium text-gray-900">${FormatUtils.truncate(value, 40)}</h4>
            <p class="text-sm text-gray-500">${FormatUtils.truncate(row.description || '', 60)}</p>
          </div>
        `
      },
      {
        key: 'matiere',
        label: 'Matière',
        render: (value) => FormatUtils.formatMatiere(value)
      },
      {
        key: 'niveau',
        label: 'Niveau',
        render: (value) => FormatUtils.formatNiveau(value)
      },
      {
        key: 'schoolName',
        label: 'École',
        render: (value) => FormatUtils.truncate(value, 25)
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
        key: 'duplicate',
        label: 'Dupliquer',
        icon: 'fas fa-copy',
        variant: 'secondary'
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
    
    // Si regroupement activé, traiter les données différemment
    let tableData = [];
    if (this.currentFilters.groupBy && Array.isArray(items) && items.length > 0 && items[0].groupBy) {
      // Données groupées
      items.forEach(group => {
        if (group.epreuves) {
          group.epreuves.forEach(epreuve => {
            if (epreuve) {
              tableData.push({
                ...epreuve,
                _groupInfo: {
                  groupKey: group.groupKey,
                  groupFields: group.groupFields
                }
              });
            }
          });
        }
      });
    } else {
      // Données normales
      tableData = items || [];
    }
    
    const tableId = TableComponent.create('#epreuves-table', {
      columns,
      data: tableData,
      pagination,
      sortable: true,
      selectable: true,
      actions,
      emptyMessage: 'Aucune épreuve trouvée',
      onSort: (key, order) => {
        this.currentSort = `${key}_${order}`;
        this.currentCursor = 0;
        this.loadEpreuves();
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
          this.loadEpreuves();
        } else if (direction === 'prev' && this.currentCursor > 0) {
          this.currentCursor = Math.max(0, this.currentCursor - (pagination.limit || 18));
          this.loadEpreuves();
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
    
    // Toggle regroupement
    const enableGrouping = DOMUtils.select('#enable-grouping');
    const groupingOptions = DOMUtils.select('#grouping-options');
    
    if (enableGrouping && groupingOptions) {
      DOMUtils.on(enableGrouping, 'change', (e) => {
        if (e.target.checked) {
          DOMUtils.removeClass(groupingOptions, 'hidden');
        } else {
          DOMUtils.addClass(groupingOptions, 'hidden');
          delete this.currentFilters.groupBy;
          delete this.currentFilters.itemsPerGroup;
          delete this.currentFilters.groupsLimit;
        }
      });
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
        this.loadEpreuves();
      });
    }
    
    // Créer une épreuve
    const createBtn = DOMUtils.select('#create-epreuve');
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
    const filters = {
      search: DOMUtils.select('#search-input')?.value || '',
      matiere: DOMUtils.select('#matiere-filter')?.value || '',
      niveau: DOMUtils.select('#niveau-filter')?.value || '',
      status: DOMUtils.select('#status-filter')?.value || 'active'
    };
    
    // Regroupement
    const enableGrouping = DOMUtils.select('#enable-grouping')?.checked;
    if (enableGrouping) {
      filters.groupBy = DOMUtils.select('#group-by')?.value || '';
      filters.itemsPerGroup = parseInt(DOMUtils.select('#items-per-group')?.value) || 4;
      filters.groupsLimit = parseInt(DOMUtils.select('#groups-limit')?.value) || 18;
    }
    
    this.currentFilters = filters;
    this.currentCursor = 0;
    this.loadEpreuves();
  },
  
  /**
   * Réinitialiser les filtres
   */
  resetFilters() {
    this.currentFilters = { status: 'active' };
    this.currentCursor = 0;
    
    // Réinitialiser les champs
    DOMUtils.select('#search-input').value = '';
    DOMUtils.select('#matiere-filter').value = '';
    DOMUtils.select('#niveau-filter').value = '';
    DOMUtils.select('#status-filter').value = 'active';
    DOMUtils.select('#enable-grouping').checked = false;
    DOMUtils.addClass(DOMUtils.select('#grouping-options'), 'hidden');
    
    this.loadEpreuves();
  },
  
  /**
   * Gérer les actions sur les lignes
   */
  async handleRowAction(action, rowId) {
    try {
      switch (action) {
        case 'view':
          this.viewEpreuve(rowId);
          break;
        case 'edit':
          this.editEpreuve(rowId);
          break;
        case 'duplicate':
          await this.duplicateEpreuve(rowId);
          break;
        case 'archive':
          await this.archiveEpreuve(rowId);
          break;
        case 'delete':
          await this.deleteEpreuve(rowId);
          break;
      }
    } catch (error) {
      console.error('Erreur action:', error);
      this.showError('Erreur lors de l\'exécution de l\'action');
    }
  },
  
  /**
   * Afficher les détails d'une épreuve
   */
  viewEpreuve(id) {
    // TODO: Implémenter la vue détaillée
    if (window.NotificationService) {
      NotificationService.info('Vue détaillée en cours de développement');
    }
  },
  
  /**
   * Modifier une épreuve
   */
  editEpreuve(id) {
    // TODO: Implémenter l'édition
    if (window.NotificationService) {
      NotificationService.info('Édition en cours de développement');
    }
  },
  
  /**
   * Dupliquer une épreuve
   */
  async duplicateEpreuve(id) {
    try {
      const result = await EpreuveService.duplicateEpreuve(id);
      if (result.success) {
        if (window.NotificationService) {
          NotificationService.success('Épreuve dupliquée avec succès');
        }
        this.loadEpreuves();
      }
    } catch (error) {
      this.showError('Erreur lors de la duplication');
    }
  },
  
  /**
   * Archiver une épreuve
   */
  async archiveEpreuve(id) {
    const confirmed = await ModalComponent.confirm({
      title: 'Archiver l\'épreuve',
      message: 'Êtes-vous sûr de vouloir archiver cette épreuve ?'
    });
    
    if (confirmed) {
      try {
        const result = await EpreuveService.archiveEpreuve(id);
        if (result.success) {
          if (window.NotificationService) {
            NotificationService.success('Épreuve archivée');
          }
          this.loadEpreuves();
        }
      } catch (error) {
        this.showError('Erreur lors de l\'archivage');
      }
    }
  },
  
  /**
   * Supprimer une épreuve
   */
  async deleteEpreuve(id) {
    const confirmed = await ModalComponent.confirm({
      title: 'Supprimer l\'épreuve',
      message: 'Êtes-vous sûr de vouloir supprimer définitivement cette épreuve ?',
      confirmText: 'Supprimer',
      cancelText: 'Annuler'
    });
    
    if (confirmed) {
      try {
        const result = await EpreuveService.deleteEpreuve(id);
        if (result.success) {
          if (window.NotificationService) {
            NotificationService.success('Épreuve supprimée');
          }
          this.loadEpreuves();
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
      { name: 'titre', label: 'Titre', type: 'text', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { 
        name: 'matiere', 
        label: 'Matière', 
        type: 'select', 
        required: true,
        options: API_CONFIG.FILTERS.MATIERES.map(m => ({ value: m, label: m }))
      },
      { 
        name: 'niveau', 
        label: 'Niveau', 
        type: 'select', 
        required: true,
        options: API_CONFIG.FILTERS.NIVEAUX.map(n => ({ value: n, label: n }))
      },
      { 
        name: 'categorie', 
        label: 'Catégorie', 
        type: 'select', 
        required: true,
        options: API_CONFIG.FILTERS.CATEGORIES.map(c => ({ value: c, label: c }))
      },
      { name: 'schoolName', label: 'École', type: 'text', required: true },
      { name: 'duree', label: 'Durée (minutes)', type: 'number' },
      { name: 'annee', label: 'Année scolaire', type: 'number' }
    ];
    
    ModalComponent.form({
      title: 'Créer une nouvelle épreuve',
      fields,
      onSubmit: async (data) => {
        try {
          const result = await EpreuveService.createEpreuve(data);
          if (result.success) {
            if (window.NotificationService) {
              NotificationService.success('Épreuve créée avec succès');
            }
            this.loadEpreuves();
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
      title: `${FormatUtils.capitalize(actionText)} les épreuves`,
      message: `Êtes-vous sûr de vouloir ${actionText} ${this.selectedIds.length} épreuve(s) ?`
    });
    
    if (confirmed) {
      try {
        const promises = this.selectedIds.map(id => {
          return action === 'archive' 
            ? EpreuveService.archiveEpreuve(id)
            : EpreuveService.deleteEpreuve(id);
        });
        
        await Promise.all(promises);
        
        if (window.NotificationService) {
          NotificationService.success(`${this.selectedIds.length} épreuve(s) ${actionText}ée(s)`);
        }
        
        this.selectedIds = [];
        this.updateBulkActions();
        this.loadEpreuves();
        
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
window.EpreuvesPage = EpreuvesPage;
