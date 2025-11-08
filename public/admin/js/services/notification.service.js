/**
 * Service de notifications pour l'interface d'administration
 */
const NotificationService = {
  
  notifications: [],
  container: null,
  
  /**
   * Initialiser le service de notifications
   */
  init() {
    this.container = DOMUtils.select('#notifications');
    if (!this.container) {
      console.warn('Container de notifications non trouvé');
    }
  },
  
  /**
   * Afficher une notification
   */
  show(message, type = 'info', options = {}) {
    const {
      duration = 5000,
      closable = true,
      persistent = false,
      actions = []
    } = options;
    
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const notification = {
      id,
      message,
      type,
      duration,
      closable,
      persistent,
      actions,
      createdAt: new Date()
    };
    
    this.notifications.push(notification);
    this.renderNotification(notification);
    
    // Auto-suppression si pas persistante
    if (!persistent && duration > 0) {
      setTimeout(() => {
        this.hide(id);
      }, duration);
    }
    
    return id;
  },
  
  /**
   * Rendre une notification
   */
  renderNotification(notification) {
    if (!this.container) return;
    
    const { id, message, type, closable, actions } = notification;
    
    const iconMap = {
      success: 'fas fa-check-circle',
      error: 'fas fa-times-circle',
      warning: 'fas fa-exclamation-triangle',
      info: 'fas fa-info-circle'
    };
    
    const icon = iconMap[type] || iconMap.info;
    
    const notificationHTML = `
      <div id="${id}" class="notification notification-${type}">
        <div class="flex items-start gap-3">
          <i class="${icon} text-lg mt-0.5"></i>
          <div class="flex-1">
            <p class="text-sm font-medium text-gray-900">${message}</p>
            ${actions.length > 0 ? `
              <div class="flex gap-2 mt-2">
                ${actions.map(action => `
                  <button class="text-xs btn btn-${action.variant || 'primary'} btn-sm" 
                          onclick="NotificationService.handleAction('${id}', '${action.key}')">
                    ${action.label}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
          ${closable ? `
            <button class="text-gray-400 hover:text-gray-600 ml-2" 
                    onclick="NotificationService.hide('${id}')">
              <i class="fas fa-times"></i>
            </button>
          ` : ''}
        </div>
      </div>
    `;
    
    this.container.insertAdjacentHTML('beforeend', notificationHTML);
    
    // Animation d'entrée
    const element = DOMUtils.select(`#${id}`);
    if (element) {
      setTimeout(() => {
        DOMUtils.addClass(element, 'show');
      }, 10);
    }
  },
  
  /**
   * Masquer une notification
   */
  hide(id) {
    const element = DOMUtils.select(`#${id}`);
    if (element) {
      DOMUtils.removeClass(element, 'show');
      
      setTimeout(() => {
        DOMUtils.remove(element);
        this.notifications = this.notifications.filter(n => n.id !== id);
      }, 300);
    }
  },
  
  /**
   * Gérer les actions des notifications
   */
  handleAction(notificationId, actionKey) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (!notification) return;
    
    const action = notification.actions.find(a => a.key === actionKey);
    if (action && action.handler) {
      action.handler();
    }
    
    // Masquer la notification après l'action
    this.hide(notificationId);
  },
  
  /**
   * Notification de succès
   */
  success(message, options = {}) {
    return this.show(message, 'success', {
      duration: 4000,
      ...options
    });
  },
  
  /**
   * Notification d'erreur
   */
  error(message, options = {}) {
    return this.show(message, 'error', {
      duration: 8000,
      ...options
    });
  },
  
  /**
   * Notification d'avertissement
   */
  warning(message, options = {}) {
    return this.show(message, 'warning', {
      duration: 6000,
      ...options
    });
  },
  
  /**
   * Notification d'information
   */
  info(message, options = {}) {
    return this.show(message, 'info', {
      duration: 5000,
      ...options
    });
  },
  
  /**
   * Notification persistante
   */
  persistent(message, type = 'info', options = {}) {
    return this.show(message, type, {
      persistent: true,
      duration: 0,
      ...options
    });
  },
  
  /**
   * Notification avec actions
   */
  withActions(message, type, actions, options = {}) {
    return this.show(message, type, {
      actions,
      persistent: true,
      duration: 0,
      ...options
    });
  },
  
  /**
   * Masquer toutes les notifications
   */
  clear() {
    this.notifications.forEach(notification => {
      this.hide(notification.id);
    });
  },
  
  /**
   * Obtenir le nombre de notifications actives
   */
  getCount() {
    return this.notifications.length;
  },
  
  /**
   * Notification de chargement
   */
  loading(message = 'Chargement en cours...') {
    return this.persistent(message, 'info', {
      closable: false
    });
  },
  
  /**
   * Notification de progression
   */
  progress(message, percentage = 0) {
    const progressHTML = `
      <div class="mt-2">
        <div class="flex items-center justify-between text-xs mb-1">
          <span>${message}</span>
          <span>${percentage}%</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div class="bg-primary-color h-2 rounded-full transition-all duration-300" 
               style="width: ${percentage}%"></div>
        </div>
      </div>
    `;
    
    return this.persistent(progressHTML, 'info', {
      closable: false
    });
  },
  
  /**
   * Mettre à jour une notification de progression
   */
  updateProgress(id, percentage, message = null) {
    const element = DOMUtils.select(`#${id}`);
    if (element) {
      const progressBar = element.querySelector('.bg-primary-color');
      const percentageText = element.querySelector('.text-xs span:last-child');
      const messageText = element.querySelector('.text-xs span:first-child');
      
      if (progressBar) {
        progressBar.style.width = `${percentage}%`;
      }
      
      if (percentageText) {
        percentageText.textContent = `${percentage}%`;
      }
      
      if (message && messageText) {
        messageText.textContent = message;
      }
      
      // Masquer automatiquement à 100%
      if (percentage >= 100) {
        setTimeout(() => {
          this.hide(id);
        }, 1000);
      }
    }
  }
};

// Export global
window.NotificationService = NotificationService;
