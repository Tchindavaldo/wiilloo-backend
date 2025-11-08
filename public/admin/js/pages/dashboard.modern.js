/**
 * 🚀 Dashboard Futuriste - Page Moderne
 */
const DashboardPage = {
  
  async init() {
    console.log('📊 Chargement Dashboard Moderne...');
    await this.render();
    await this.loadStats();
    this.initAnimations();
  },
  
  async render() {
    const content = DOMUtils.select('#page-content');
    
    DOMUtils.setHTML(content, `
      <div class="dashboard-container">
        <!-- Hero Header avec Gradient -->
        <div class="dashboard-hero">
          <div class="hero-content">
            <h1 class="hero-title">
              <span class="gradient-text">Tableau de Bord</span>
            </h1>
            <p class="hero-subtitle">Gestion des épreuves et corrections</p>
          </div>
          <div class="hero-actions">
            <button class="btn btn-primary btn-glow">
              <i class="fas fa-plus"></i>
              Nouvelle Épreuve
            </button>
          </div>
        </div>

        <!-- Stats Cards avec Glassmorphism -->
        <div class="stats-grid grid grid-cols-4 gap-4">
          <div class="stat-card card" data-stat="epreuves">
            <div class="stat-icon purple-glow">
              <i class="fas fa-file-alt"></i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Épreuves</div>
              <div class="stat-value" data-target="1247">0</div>
              <div class="stat-change positive">
                <i class="fas fa-arrow-up"></i> +12% ce mois
              </div>
            </div>
          </div>

          <div class="stat-card card" data-stat="corrections">
            <div class="stat-icon blue-glow">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Corrections</div>
              <div class="stat-value" data-target="892">0</div>
              <div class="stat-change positive">
                <i class="fas fa-arrow-up"></i> +8% ce mois
              </div>
            </div>
          </div>

          <div class="stat-card card" data-stat="downloads">
            <div class="stat-icon green-glow">
              <i class="fas fa-download"></i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Téléchargements</div>
              <div class="stat-value" data-target="15420">0</div>
              <div class="stat-change positive">
                <i class="fas fa-arrow-up"></i> +24% ce mois
              </div>
            </div>
          </div>

          <div class="stat-card card" data-stat="schools">
            <div class="stat-icon orange-glow">
              <i class="fas fa-school"></i>
            </div>
            <div class="stat-content">
              <div class="stat-label">Écoles</div>
              <div class="stat-value" data-target="48">0</div>
              <div class="stat-change">
                <i class="fas fa-minus"></i> Stable
              </div>
            </div>
          </div>
        </div>

        <!-- Charts Section -->
        <div class="charts-grid grid grid-cols-2 gap-4">
          <div class="chart-card card">
            <div class="card-header">
              <h3>Répartition par Matière</h3>
              <button class="btn-icon"><i class="fas fa-ellipsis-v"></i></button>
            </div>
            <div class="chart-placeholder" style="height: 300px">
              <canvas id="matiereChart"></canvas>
            </div>
          </div>

          <div class="chart-card card">
            <div class="card-header">
              <h3>Activité Mensuelle</h3>
              <button class="btn-icon"><i class="fas fa-ellipsis-v"></i></button>
            </div>
            <div class="chart-placeholder" style="height: 300px">
              <canvas id="activityChart"></canvas>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="activity-section card">
          <div class="card-header">
            <h3><i class="fas fa-clock"></i> Activité Récente</h3>
            <a href="#" class="link-primary">Voir tout</a>
          </div>
          <div class="activity-list">
            <div class="activity-item">
              <div class="activity-icon purple-glow">
                <i class="fas fa-file-upload"></i>
              </div>
              <div class="activity-content">
                <div class="activity-title">Nouvelle épreuve ajoutée</div>
                <div class="activity-meta">Mathématiques • Lycée Technique • Il y a 2h</div>
              </div>
              <div class="activity-badge badge-success">Nouveau</div>
            </div>

            <div class="activity-item">
              <div class="activity-icon blue-glow">
                <i class="fas fa-check"></i>
              </div>
              <div class="activity-content">
                <div class="activity-title">Correction validée</div>
                <div class="activity-meta">Physique-Chimie • Niveau Premium • Il y a 4h</div>
              </div>
              <div class="activity-badge badge-info">Validé</div>
            </div>

            <div class="activity-item">
              <div class="activity-icon green-glow">
                <i class="fas fa-download"></i>
              </div>
              <div class="activity-content">
                <div class="activity-title">150 téléchargements</div>
                <div class="activity-meta">SVT • Collège Moderne • Aujourd'hui</div>
              </div>
              <div class="activity-badge badge-success">Populaire</div>
            </div>
          </div>
        </div>
      </div>
    `);
  },
  
  async loadStats() {
    // Animation des chiffres
    this.animateCounters();
  },
  
  initAnimations() {
    // Ajouter des animations d'apparition
    const cards = document.querySelectorAll('.stat-card, .chart-card, .activity-section');
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.style.animation = 'slideUp 0.5s ease-out forwards';
        card.style.opacity = '0';
        setTimeout(() => card.style.opacity = '1', 50);
      }, index * 100);
    });
  },
  
  animateCounters() {
    const counters = document.querySelectorAll('.stat-value[data-target]');
    
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'));
      const duration = 2000; // 2 secondes
      const start = 0;
      const increment = target / (duration / 16); // 60 FPS
      
      let current = start;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          counter.textContent = target.toLocaleString();
          clearInterval(timer);
        } else {
          counter.textContent = Math.floor(current).toLocaleString();
        }
      }, 16);
    });
  }
};

// Animations CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);

window.DashboardPage = DashboardPage;
