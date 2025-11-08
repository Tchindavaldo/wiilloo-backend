/**
 * 🎨 Header Futuriste avec Glassmorphism
 */
const HeaderComponent = {
  
  init() {
    this.render();
    this.attachEvents();
  },
  
  render() {
    const header = DOMUtils.select('#header');
    if (!header) return;
    
    DOMUtils.setHTML(header, `
      <div class="header-left">
        <div class="header-logo">
          <i class="fas fa-graduation-cap"></i>
          <span>WIILLOO</span>
        </div>
        <div class="header-search">
          <i class="fas fa-search"></i>
          <input type="text" placeholder="Rechercher..." />
        </div>
      </div>
      
      <div class="header-right">
        <button class="header-btn" title="Notifications">
          <i class="fas fa-bell"></i>
          <span class="badge">3</span>
        </button>
        
        <button class="header-btn" title="Messages">
          <i class="fas fa-envelope"></i>
          <span class="badge">5</span>
        </button>
        
        <div class="header-divider"></div>
        
        <div class="user-menu">
          <div class="user-avatar">
            <i class="fas fa-user"></i>
          </div>
          <div class="user-info">
            <div class="user-name">Admin</div>
            <div class="user-role">Administrateur</div>
          </div>
          <i class="fas fa-chevron-down"></i>
        </div>
      </div>
    `);
    
    this.addStyles();
  },
  
  attachEvents() {
    // Event listeners pour les interactions
    const searchInput = DOMUtils.select('.header-search input');
    if (searchInput) {
      searchInput.addEventListener('focus', () => {
        searchInput.parentElement.style.boxShadow = '0 0 20px rgba(99, 102, 241, 0.3)';
      });
      searchInput.addEventListener('blur', () => {
        searchInput.parentElement.style.boxShadow = 'none';
      });
    }
  },
  
  addStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .header-left {
        display: flex;
        align-items: center;
        gap: 2rem;
      }
      
      .header-logo {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        font-size: 1.5rem;
        font-weight: 800;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        letter-spacing: -1px;
      }
      
      .header-logo i {
        font-size: 1.75rem;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      
      .header-search {
        position: relative;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 0.625rem 1rem;
        width: 350px;
        transition: all 0.3s;
      }
      
      .header-search:hover {
        background: rgba(255, 255, 255, 0.08);
      }
      
      .header-search i {
        color: var(--text-dim);
      }
      
      .header-search input {
        flex: 1;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.9375rem;
        outline: none;
      }
      
      .header-search input::placeholder {
        color: var(--text-dim);
      }
      
      .header-right {
        display: flex;
        align-items: center;
        gap: 1rem;
      }
      
      .header-btn {
        position: relative;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        color: var(--text-dim);
        cursor: pointer;
        transition: all 0.2s;
      }
      
      .header-btn:hover {
        background: rgba(99, 102, 241, 0.1);
        color: var(--text);
        box-shadow: 0 0 15px rgba(99, 102, 241, 0.3);
      }
      
      .header-btn .badge {
        position: absolute;
        top: -4px;
        right: -4px;
        background: linear-gradient(135deg, #f59e0b, #f97316);
        color: white;
        font-size: 0.625rem;
        font-weight: 700;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid var(--bg-dark);
        box-shadow: 0 0 10px rgba(245, 158, 11, 0.5);
      }
      
      .header-divider {
        width: 1px;
        height: 24px;
        background: rgba(255, 255, 255, 0.1);
        margin: 0 0.5rem;
      }
      
      .user-menu {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.5rem 1rem;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        cursor: pointer;
        transition: all 0.2s;
      }
      
      .user-menu:hover {
        background: rgba(255, 255, 255, 0.08);
        box-shadow: 0 0 15px rgba(99, 102, 241, 0.2);
      }
      
      .user-avatar {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 1rem;
      }
      
      .user-info {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      
      .user-name {
        font-weight: 600;
        font-size: 0.875rem;
        color: var(--text);
      }
      
      .user-role {
        font-size: 0.75rem;
        color: var(--text-dim);
      }
    `;
    document.head.appendChild(style);
  }
};

window.HeaderComponent = HeaderComponent;
