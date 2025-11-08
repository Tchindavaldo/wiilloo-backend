/**
 * 🎨 Sidebar Futuriste avec Navigation Moderne
 */
const SidebarComponent = {
  
  init() {
    this.render();
    this.attachEvents();
  },
  
  render() {
    const sidebar = DOMUtils.select('#sidebar');
    if (!sidebar) return;
    
    DOMUtils.setHTML(sidebar, `
      <div class="sidebar-content">
        <nav class="sidebar-nav">
          <div class="nav-section">
            <div class="nav-section-title">Menu Principal</div>
            
            <a href="#dashboard" class="nav-item active" data-page="dashboard">
              <i class="nav-icon fas fa-chart-line"></i>
              <span>Dashboard</span>
            </a>
            
            <a href="#epreuves" class="nav-item" data-page="epreuves">
              <i class="nav-icon fas fa-file-alt"></i>
              <span>Épreuves</span>
              <span class="nav-badge">1247</span>
            </a>
            
            <a href="#corrections" class="nav-item" data-page="corrections">
              <i class="nav-icon fas fa-check-circle"></i>
              <span>Corrections</span>
              <span class="nav-badge">892</span>
            </a>
            
            <a href="#upload" class="nav-item" data-page="upload">
              <i class="nav-icon fas fa-cloud-upload-alt"></i>
              <span>Upload</span>
            </a>
          </div>
          
          <div class="nav-section">
            <div class="nav-section-title">Gestion</div>
            
            <a href="#schools" class="nav-item" data-page="schools">
              <i class="nav-icon fas fa-school"></i>
              <span>Écoles</span>
            </a>
            
            <a href="#analytics" class="nav-item" data-page="analytics">
              <i class="nav-icon fas fa-chart-pie"></i>
              <span>Analytiques</span>
            </a>
            
            <a href="#settings" class="nav-item" data-page="settings">
              <i class="nav-icon fas fa-cog"></i>
              <span>Paramètres</span>
            </a>
          </div>
        </nav>
        
        <div class="sidebar-footer">
          <div class="api-status">
            <div class="status-indicator online"></div>
            <div class="status-text">
              <div class="status-label">API Status</div>
              <div class="status-value">En ligne</div>
            </div>
          </div>
        </div>
      </div>
    `);
    
    this.addStyles();
  },
  
  attachEvents() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.setActiveMenuItem(item.dataset.page);
        
        // Navigation
        if (window.Router) {
          Router.navigate(item.dataset.page);
        }
      });
    });
  },
  
  setActiveMenuItem(page) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      if (item.dataset.page === page) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  },
  
  updateCounts(stats) {
    const badges = {
      'epreuves': stats.epreuves || 0,
      'corrections': stats.corrections || 0
    };
    
    Object.entries(badges).forEach(([page, count]) => {
      const item = DOMUtils.select(`[data-page="${page}"] .nav-badge`);
      if (item) {
        item.textContent = count;
      }
    });
  },
  
  updateApiStatus(isOnline) {
    const indicator = DOMUtils.select('.status-indicator');
    const statusValue = DOMUtils.select('.status-value');
    
    if (indicator && statusValue) {
      if (isOnline) {
        indicator.className = 'status-indicator online';
        statusValue.textContent = 'En ligne';
      } else {
        indicator.className = 'status-indicator offline';
        statusValue.textContent = 'Hors ligne';
      }
    }
  },
  
  addStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .sidebar-content {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
      
      .sidebar-nav {
        flex: 1;
        padding: 1.5rem 1rem;
        overflow-y: auto;
      }
      
      .nav-section {
        margin-bottom: 2rem;
      }
      
      .nav-section-title {
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        color: var(--text-dim);
        padding: 0 1rem;
        margin-bottom: 0.75rem;
      }
      
      .nav-item {
        display: flex;
        align-items: center;
        gap: 0.875rem;
        padding: 0.875rem 1rem;
        margin-bottom: 0.375rem;
        border-radius: 12px;
        color: var(--text-dim);
        text-decoration: none;
        transition: all 0.2s;
        cursor: pointer;
        position: relative;
        overflow: hidden;
      }
      
      .nav-item::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        width: 0;
        height: 100%;
        background: linear-gradient(90deg, rgba(99, 102, 241, 0.2), transparent);
        transition: width 0.3s;
      }
      
      .nav-item:hover::before {
        width: 100%;
      }
      
      .nav-item:hover {
        color: var(--text);
        background: rgba(99, 102, 241, 0.05);
        transform: translateX(4px);
      }
      
      .nav-item.active {
        background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15));
        color: var(--text);
        box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
        border-left: 3px solid;
        border-image: linear-gradient(135deg, #6366f1, #8b5cf6) 1;
      }
      
      .nav-icon {
        font-size: 1.125rem;
        width: 24px;
        text-align: center;
        position: relative;
        z-index: 1;
      }
      
      .nav-item.active .nav-icon {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      
      .nav-item span:not(.nav-badge) {
        flex: 1;
        font-weight: 500;
        position: relative;
        z-index: 1;
      }
      
      .nav-badge {
        padding: 0.25rem 0.5rem;
        background: rgba(99, 102, 241, 0.2);
        color: #6366f1;
        font-size: 0.75rem;
        font-weight: 600;
        border-radius: 6px;
        position: relative;
        z-index: 1;
      }
      
      .nav-item.active .nav-badge {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
      }
      
      .sidebar-footer {
        padding: 1.5rem;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      
      .api-status {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.875rem;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 12px;
      }
      
      .status-indicator {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        position: relative;
      }
      
      .status-indicator::before {
        content: '';
        position: absolute;
        inset: -4px;
        border-radius: 50%;
        opacity: 0.3;
        animation: statusPulse 2s ease-in-out infinite;
      }
      
      .status-indicator.online {
        background: #10b981;
      }
      
      .status-indicator.online::before {
        background: #10b981;
      }
      
      .status-indicator.offline {
        background: #ef4444;
      }
      
      .status-indicator.offline::before {
        background: #ef4444;
      }
      
      @keyframes statusPulse {
        0%, 100% {
          transform: scale(1);
          opacity: 0.3;
        }
        50% {
          transform: scale(1.5);
          opacity: 0;
        }
      }
      
      .status-text {
        flex: 1;
      }
      
      .status-label {
        font-size: 0.75rem;
        color: var(--text-dim);
        margin-bottom: 0.125rem;
      }
      
      .status-value {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }
    `;
    document.head.appendChild(style);
  }
};

window.SidebarComponent = SidebarComponent;
