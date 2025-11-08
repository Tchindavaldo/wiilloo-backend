/**
 * Page Dashboard - Tableau de bord principal
 */
const DashboardPage = {
  
  /**
   * Initialiser la page dashboard
   */
  async init() {
    await this.render();
    await this.loadStats();
    this.bindEvents();
  },
  
  /**
   * Rendre la page
   */
  async render() {
    const content = `
      <div class="space-y-6">
        <!-- En-tête -->
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Tableau de bord</h1>
            <p class="text-gray-600">Vue d'ensemble de votre plateforme Wiilloo</p>
          </div>
          <div class="flex gap-2">
            <button id="refresh-stats" class="btn btn-secondary">
              <i class="fas fa-sync-alt"></i>
              Actualiser
            </button>
            <button id="export-data" class="btn btn-primary">
              <i class="fas fa-download"></i>
              Exporter
            </button>
          </div>
        </div>
        
        <!-- Statistiques principales -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="card stat-card">
            <div class="card-body">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">Total Épreuves</p>
                  <p class="text-2xl font-bold text-gray-900" id="total-epreuves">-</p>
                </div>
                <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i class="fas fa-file-text text-blue-600 text-xl"></i>
                </div>
              </div>
              <div class="mt-4">
                <span class="text-sm text-green-600" id="epreuves-trend">-</span>
              </div>
            </div>
          </div>
          
          <div class="card stat-card">
            <div class="card-body">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">Total Corrections</p>
                  <p class="text-2xl font-bold text-gray-900" id="total-corrections">-</p>
                </div>
                <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i class="fas fa-check-circle text-green-600 text-xl"></i>
                </div>
              </div>
              <div class="mt-4">
                <span class="text-sm text-green-600" id="corrections-trend">-</span>
              </div>
            </div>
          </div>
          
          <div class="card stat-card">
            <div class="card-body">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">Téléchargements</p>
                  <p class="text-2xl font-bold text-gray-900" id="total-downloads">-</p>
                </div>
                <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i class="fas fa-download text-purple-600 text-xl"></i>
                </div>
              </div>
              <div class="mt-4">
                <span class="text-sm text-green-600" id="downloads-trend">-</span>
              </div>
            </div>
          </div>
          
          <div class="card stat-card">
            <div class="card-body">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-gray-600">Écoles Actives</p>
                  <p class="text-2xl font-bold text-gray-900" id="total-schools">-</p>
                </div>
                <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <i class="fas fa-school text-orange-600 text-xl"></i>
                </div>
              </div>
              <div class="mt-4">
                <span class="text-sm text-green-600" id="schools-trend">-</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Graphiques et données -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Répartition par matière -->
          <div class="card">
            <div class="card-header">
              <h3 class="text-lg font-semibold">Répartition par Matière</h3>
            </div>
            <div class="card-body">
              <div id="matieres-chart" class="h-64 flex items-center justify-center text-gray-500">
                <div class="text-center">
                  <div class="spinner mb-2"></div>
                  <p>Chargement des données...</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Répartition par niveau -->
          <div class="card">
            <div class="card-header">
              <h3 class="text-lg font-semibold">Répartition par Niveau</h3>
            </div>
            <div class="card-body">
              <div id="niveaux-chart" class="h-64 flex items-center justify-center text-gray-500">
                <div class="text-center">
                  <div class="spinner mb-2"></div>
                  <p>Chargement des données...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Activité récente -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Épreuves récentes -->
          <div class="card">
            <div class="card-header">
              <div class="flex items-center justify-between">
                <h3 class="text-lg font-semibold">Épreuves Récentes</h3>
                <a href="#epreuves" class="text-sm text-primary-color hover:text-primary-hover">
                  Voir tout
                </a>
              </div>
            </div>
            <div class="card-body">
              <div id="recent-epreuves" class="space-y-3">
                <div class="text-center py-4">
                  <div class="spinner mb-2"></div>
                  <p class="text-gray-500">Chargement...</p>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Corrections récentes -->
          <div class="card">
            <div class="card-header">
              <div class="flex items-center justify-between">
                <h3 class="text-lg font-semibold">Corrections Récentes</h3>
                <a href="#corrections" class="text-sm text-primary-color hover:text-primary-hover">
                  Voir tout
                </a>
              </div>
            </div>
            <div class="card-body">
              <div id="recent-corrections" class="space-y-3">
                <div class="text-center py-4">
                  <div class="spinner mb-2"></div>
                  <p class="text-gray-500">Chargement...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    
    const mainContent = DOMUtils.select('#page-content');
    DOMUtils.setHTML(mainContent, content);
  },
  
  /**
   * Charger les statistiques
   */
  async loadStats() {
    try {
      // Charger les statistiques principales
      await Promise.all([
        this.loadMainStats(),
        this.loadChartData(),
        this.loadRecentActivity()
      ]);
    } catch (error) {
      console.error('Erreur chargement statistiques:', error);
      this.showError('Impossible de charger les statistiques');
    }
  },
  
  /**
   * Charger les statistiques principales
   */
  async loadMainStats() {
    try {
      // Simuler des données pour le moment
      // TODO: Remplacer par de vraies requêtes API
      const stats = {
        totalEpreuves: 1247,
        totalCorrections: 892,
        totalDownloads: 15634,
        totalSchools: 45,
        trends: {
          epreuves: '+12% ce mois',
          corrections: '+8% ce mois',
          downloads: '+25% ce mois',
          schools: '+3 nouvelles'
        }
      };
      
      // Mettre à jour l'interface
      DOMUtils.select('#total-epreuves').textContent = FormatUtils.formatNumber(stats.totalEpreuves);
      DOMUtils.select('#total-corrections').textContent = FormatUtils.formatNumber(stats.totalCorrections);
      DOMUtils.select('#total-downloads').textContent = FormatUtils.formatNumber(stats.totalDownloads);
      DOMUtils.select('#total-schools').textContent = FormatUtils.formatNumber(stats.totalSchools);
      
      DOMUtils.select('#epreuves-trend').textContent = stats.trends.epreuves;
      DOMUtils.select('#corrections-trend').textContent = stats.trends.corrections;
      DOMUtils.select('#downloads-trend').textContent = stats.trends.downloads;
      DOMUtils.select('#schools-trend').textContent = stats.trends.schools;
      
    } catch (error) {
      console.error('Erreur stats principales:', error);
    }
  },
  
  /**
   * Charger les données des graphiques
   */
  async loadChartData() {
    try {
      // Simuler des données de répartition
      const matieresData = [
        { name: 'Mathématiques', value: 35, color: '#3b82f6' },
        { name: 'Physique', value: 25, color: '#8b5cf6' },
        { name: 'Chimie', value: 20, color: '#10b981' },
        { name: 'SVT', value: 12, color: '#f59e0b' },
        { name: 'Autres', value: 8, color: '#6b7280' }
      ];
      
      const niveauxData = [
        { name: 'Terminale', value: 30, color: '#dc2626' },
        { name: 'Première', value: 25, color: '#06b6d4' },
        { name: 'Seconde', value: 20, color: '#8b5cf6' },
        { name: 'Troisième', value: 15, color: '#ef4444' },
        { name: 'Autres', value: 10, color: '#6b7280' }
      ];
      
      this.renderChart('#matieres-chart', matieresData);
      this.renderChart('#niveaux-chart', niveauxData);
      
    } catch (error) {
      console.error('Erreur données graphiques:', error);
    }
  },
  
  /**
   * Rendre un graphique simple (barres horizontales)
   */
  renderChart(containerId, data) {
    const container = DOMUtils.select(containerId);
    if (!container) return;
    
    const chartHTML = data.map(item => `
      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center gap-3 flex-1">
          <div class="w-3 h-3 rounded-full" style="background-color: ${item.color}"></div>
          <span class="text-sm font-medium text-gray-700">${item.name}</span>
        </div>
        <div class="flex items-center gap-3">
          <div class="w-24 bg-gray-200 rounded-full h-2">
            <div class="h-2 rounded-full" style="width: ${item.value}%; background-color: ${item.color}"></div>
          </div>
          <span class="text-sm font-semibold text-gray-900 w-8">${item.value}%</span>
        </div>
      </div>
    `).join('');
    
    DOMUtils.setHTML(container, chartHTML);
  },
  
  /**
   * Charger l'activité récente
   */
  async loadRecentActivity() {
    try {
      // Simuler des épreuves récentes
      const recentEpreuves = [
        {
          id: '1',
          titre: 'Contrôle de Mathématiques - Dérivées',
          matiere: 'Mathématiques',
          niveau: 'Terminale',
          schoolName: 'Lycée Victor Hugo',
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // Il y a 2h
        },
        {
          id: '2',
          titre: 'TP Physique - Optique',
          matiere: 'Physique',
          niveau: 'Première',
          schoolName: 'Lycée Pasteur',
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000) // Il y a 5h
        },
        {
          id: '3',
          titre: 'Devoir SVT - Génétique',
          matiere: 'SVT',
          niveau: 'Terminale',
          schoolName: 'Collège Jean Moulin',
          createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000) // Il y a 8h
        }
      ];
      
      // Simuler des corrections récentes
      const recentCorrections = [
        {
          id: '1',
          epreuveTitle: 'Contrôle Chimie - Acides/Bases',
          qualityLevel: 'excellent',
          correcteurNom: 'Dr. Martin',
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000) // Il y a 1h
        },
        {
          id: '2',
          epreuveTitle: 'Examen Maths - Intégrales',
          qualityLevel: 'good',
          correcteurNom: 'Prof. Dubois',
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000) // Il y a 3h
        },
        {
          id: '3',
          epreuveTitle: 'TP Physique - Mécanique',
          qualityLevel: 'excellent',
          correcteurNom: 'Dr. Leroy',
          createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000) // Il y a 6h
        }
      ];
      
      this.renderRecentEpreuves(recentEpreuves);
      this.renderRecentCorrections(recentCorrections);
      
    } catch (error) {
      console.error('Erreur activité récente:', error);
    }
  },
  
  /**
   * Rendre les épreuves récentes
   */
  renderRecentEpreuves(epreuves) {
    const container = DOMUtils.select('#recent-epreuves');
    if (!container) return;
    
    const html = epreuves.map(epreuve => `
      <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div class="flex-1">
          <h4 class="font-medium text-gray-900 text-sm">${FormatUtils.truncate(epreuve.titre, 40)}</h4>
          <div class="flex items-center gap-2 mt-1">
            ${FormatUtils.formatMatiere(epreuve.matiere)}
            ${FormatUtils.formatNiveau(epreuve.niveau)}
          </div>
          <p class="text-xs text-gray-500 mt-1">${epreuve.schoolName}</p>
        </div>
        <div class="text-right">
          <p class="text-xs text-gray-500">${FormatUtils.formatRelativeTime(epreuve.createdAt)}</p>
        </div>
      </div>
    `).join('');
    
    DOMUtils.setHTML(container, html);
  },
  
  /**
   * Rendre les corrections récentes
   */
  renderRecentCorrections(corrections) {
    const container = DOMUtils.select('#recent-corrections');
    if (!container) return;
    
    const html = corrections.map(correction => `
      <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div class="flex-1">
          <h4 class="font-medium text-gray-900 text-sm">${FormatUtils.truncate(correction.epreuveTitle, 40)}</h4>
          <div class="flex items-center gap-2 mt-1">
            ${FormatUtils.formatQualityLevel(correction.qualityLevel)}
            <span class="text-xs text-gray-500">par ${correction.correcteurNom}</span>
          </div>
        </div>
        <div class="text-right">
          <p class="text-xs text-gray-500">${FormatUtils.formatRelativeTime(correction.createdAt)}</p>
        </div>
      </div>
    `).join('');
    
    DOMUtils.setHTML(container, html);
  },
  
  /**
   * Lier les événements
   */
  bindEvents() {
    // Actualiser les statistiques
    const refreshBtn = DOMUtils.select('#refresh-stats');
    if (refreshBtn) {
      DOMUtils.on(refreshBtn, 'click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = '<div class="spinner"></div> Actualisation...';
        
        try {
          await this.loadStats();
          if (window.NotificationService) {
            NotificationService.success('Statistiques actualisées');
          }
        } catch (error) {
          if (window.NotificationService) {
            NotificationService.error('Erreur lors de l\'actualisation');
          }
        } finally {
          refreshBtn.disabled = false;
          refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Actualiser';
        }
      });
    }
    
    // Exporter les données
    const exportBtn = DOMUtils.select('#export-data');
    if (exportBtn) {
      DOMUtils.on(exportBtn, 'click', () => {
        this.exportData();
      });
    }
  },
  
  /**
   * Exporter les données
   */
  exportData() {
    if (window.NotificationService) {
      NotificationService.info('Export en cours de développement');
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
window.DashboardPage = DashboardPage;
