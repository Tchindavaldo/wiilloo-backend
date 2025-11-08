/**
 * Utilitaires DOM pour l'interface d'administration
 */
const DOMUtils = {
  
  /**
   * Sélectionner un élément
   */
  select(selector) {
    return document.querySelector(selector);
  },
  
  /**
   * Sélectionner plusieurs éléments
   */
  selectAll(selector) {
    return document.querySelectorAll(selector);
  },
  
  /**
   * Créer un élément avec attributs et contenu
   */
  createElement(tag, attributes = {}, content = '') {
    const element = document.createElement(tag);
    
    // Ajouter les attributs
    Object.keys(attributes).forEach(key => {
      if (key === 'className') {
        element.className = attributes[key];
      } else if (key === 'innerHTML') {
        element.innerHTML = attributes[key];
      } else {
        element.setAttribute(key, attributes[key]);
      }
    });
    
    // Ajouter le contenu
    if (content) {
      element.textContent = content;
    }
    
    return element;
  },
  
  /**
   * Ajouter des classes CSS
   */
  addClass(element, ...classes) {
    if (element) {
      element.classList.add(...classes);
    }
  },
  
  /**
   * Supprimer des classes CSS
   */
  removeClass(element, ...classes) {
    if (element) {
      element.classList.remove(...classes);
    }
  },
  
  /**
   * Basculer une classe CSS
   */
  toggleClass(element, className) {
    if (element) {
      element.classList.toggle(className);
    }
  },
  
  /**
   * Vérifier si un élément a une classe
   */
  hasClass(element, className) {
    return element ? element.classList.contains(className) : false;
  },
  
  /**
   * Vider le contenu d'un élément
   */
  empty(element) {
    if (element) {
      element.innerHTML = '';
    }
  },
  
  /**
   * Supprimer un élément du DOM
   */
  remove(element) {
    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
  },
  
  /**
   * Insérer du HTML dans un élément
   */
  setHTML(element, html) {
    if (element) {
      element.innerHTML = html;
    }
  },
  
  /**
   * Ajouter un écouteur d'événement
   */
  on(element, event, handler, options = {}) {
    if (element) {
      element.addEventListener(event, handler, options);
    }
  },
  
  /**
   * Supprimer un écouteur d'événement
   */
  off(element, event, handler) {
    if (element) {
      element.removeEventListener(event, handler);
    }
  },
  
  /**
   * Déclencher un événement personnalisé
   */
  trigger(element, eventName, data = {}) {
    if (element) {
      const event = new CustomEvent(eventName, { detail: data });
      element.dispatchEvent(event);
    }
  },
  
  /**
   * Attendre que le DOM soit prêt
   */
  ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  },
  
  /**
   * Faire défiler vers un élément
   */
  scrollTo(element, options = {}) {
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        ...options
      });
    }
  },
  
  /**
   * Obtenir les données d'un formulaire
   */
  getFormData(form) {
    if (!form) return {};
    
    const formData = new FormData(form);
    const data = {};
    
    for (let [key, value] of formData.entries()) {
      data[key] = value;
    }
    
    return data;
  },
  
  /**
   * Remplir un formulaire avec des données
   */
  setFormData(form, data) {
    if (!form || !data) return;
    
    Object.keys(data).forEach(key => {
      const field = form.querySelector(`[name="${key}"]`);
      if (field) {
        if (field.type === 'checkbox' || field.type === 'radio') {
          field.checked = !!data[key];
        } else {
          field.value = data[key] || '';
        }
      }
    });
  },
  
  /**
   * Valider un formulaire
   */
  validateForm(form) {
    if (!form) return false;
    
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        this.addClass(field, 'error');
        isValid = false;
      } else {
        this.removeClass(field, 'error');
      }
    });
    
    return isValid;
  },
  
  /**
   * Afficher/masquer un élément
   */
  show(element) {
    if (element) {
      this.removeClass(element, 'hidden');
    }
  },
  
  hide(element) {
    if (element) {
      this.addClass(element, 'hidden');
    }
  },
  
  toggle(element) {
    if (element) {
      this.toggleClass(element, 'hidden');
    }
  },
  
  /**
   * Créer un élément de chargement
   */
  createLoader(text = 'Chargement...') {
    return this.createElement('div', {
      className: 'flex items-center justify-center gap-2 p-4'
    }, `
      <div class="spinner"></div>
      <span>${text}</span>
    `);
  },
  
  /**
   * Debounce pour les événements
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
};

// Export global
window.DOMUtils = DOMUtils;
