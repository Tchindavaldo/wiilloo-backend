/**
 * Composant Modal réutilisable
 */
const ModalComponent = {
  
  /**
   * Créer et afficher une modale
   */
  show(options = {}) {
    const {
      title = 'Modal',
      content = '',
      size = 'md', // sm, md, lg, xl
      closable = true,
      buttons = [],
      onShow = null,
      onHide = null
    } = options;
    
    // Supprimer les modales existantes
    this.hideAll();
    
    const modalId = `modal-${Date.now()}`;
    const sizeClass = this.getSizeClass(size);
    
    const modalHTML = `
      <div id="${modalId}" class="modal-overlay" data-modal-id="${modalId}">
        <div class="modal ${sizeClass}">
          <div class="modal-header">
            <h3 class="modal-title">${title}</h3>
            ${closable ? '<button class="modal-close" data-action="close"><i class="fas fa-times"></i></button>' : ''}
          </div>
          <div class="modal-body">
            ${content}
          </div>
          ${buttons.length > 0 ? `
            <div class="modal-footer">
              ${buttons.map(btn => this.createButton(btn)).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    `;
    
    // Ajouter la modale au container
    const container = DOMUtils.select('#modal-container');
    if (container) {
      container.insertAdjacentHTML('beforeend', modalHTML);
    }
    
    const modalElement = DOMUtils.select(`#${modalId}`);
    if (modalElement) {
      // Lier les événements
      this.bindModalEvents(modalElement, { onHide });
      
      // Afficher la modale avec animation
      setTimeout(() => {
        DOMUtils.addClass(modalElement, 'active');
      }, 10);
      
      // Callback onShow
      if (onShow) {
        onShow(modalElement);
      }
    }
    
    return modalId;
  },
  
  /**
   * Masquer une modale spécifique
   */
  hide(modalId) {
    const modalElement = DOMUtils.select(`#${modalId}`);
    if (modalElement) {
      DOMUtils.removeClass(modalElement, 'active');
      
      setTimeout(() => {
        DOMUtils.remove(modalElement);
      }, 250);
    }
  },
  
  /**
   * Masquer toutes les modales
   */
  hideAll() {
    const modals = DOMUtils.selectAll('.modal-overlay');
    modals.forEach(modal => {
      DOMUtils.removeClass(modal, 'active');
      setTimeout(() => {
        DOMUtils.remove(modal);
      }, 250);
    });
  },
  
  /**
   * Lier les événements d'une modale
   */
  bindModalEvents(modalElement, options = {}) {
    const { onHide } = options;
    
    // Fermer en cliquant sur l'overlay
    DOMUtils.on(modalElement, 'click', (e) => {
      if (e.target === modalElement) {
        const modalId = modalElement.getAttribute('data-modal-id');
        this.hide(modalId);
        if (onHide) onHide();
      }
    });
    
    // Fermer avec le bouton close
    const closeBtn = modalElement.querySelector('.modal-close');
    if (closeBtn) {
      DOMUtils.on(closeBtn, 'click', () => {
        const modalId = modalElement.getAttribute('data-modal-id');
        this.hide(modalId);
        if (onHide) onHide();
      });
    }
    
    // Fermer avec Escape
    DOMUtils.on(document, 'keydown', (e) => {
      if (e.key === 'Escape') {
        const modalId = modalElement.getAttribute('data-modal-id');
        this.hide(modalId);
        if (onHide) onHide();
      }
    });
    
    // Gérer les actions des boutons
    const actionButtons = modalElement.querySelectorAll('[data-action]');
    actionButtons.forEach(btn => {
      DOMUtils.on(btn, 'click', (e) => {
        const action = btn.getAttribute('data-action');
        const modalId = modalElement.getAttribute('data-modal-id');
        
        if (action === 'close') {
          this.hide(modalId);
          if (onHide) onHide();
        }
      });
    });
  },
  
  /**
   * Créer un bouton pour la modale
   */
  createButton(button) {
    const {
      text = 'Button',
      action = 'close',
      variant = 'secondary',
      icon = null,
      disabled = false,
      onClick = null
    } = button;
    
    const iconHTML = icon ? `<i class="${icon}"></i>` : '';
    const disabledAttr = disabled ? 'disabled' : '';
    const onClickAttr = onClick ? `onclick="${onClick}"` : '';
    
    return `
      <button 
        class="btn btn-${variant}" 
        data-action="${action}"
        ${disabledAttr}
        ${onClickAttr}
      >
        ${iconHTML}
        ${text}
      </button>
    `;
  },
  
  /**
   * Obtenir la classe de taille
   */
  getSizeClass(size) {
    const sizeMap = {
      sm: 'w-96',
      md: 'w-[32rem]',
      lg: 'w-[48rem]',
      xl: 'w-[64rem]'
    };
    
    return sizeMap[size] || sizeMap.md;
  },
  
  /**
   * Modale de confirmation
   */
  confirm(options = {}) {
    const {
      title = 'Confirmation',
      message = 'Êtes-vous sûr ?',
      confirmText = 'Confirmer',
      cancelText = 'Annuler',
      onConfirm = null,
      onCancel = null
    } = options;
    
    return new Promise((resolve) => {
      const modalId = this.show({
        title,
        content: `<p class="text-gray-700">${message}</p>`,
        size: 'sm',
        buttons: [
          {
            text: cancelText,
            action: 'cancel',
            variant: 'secondary',
            onClick: () => {
              this.hide(modalId);
              if (onCancel) onCancel();
              resolve(false);
            }
          },
          {
            text: confirmText,
            action: 'confirm',
            variant: 'primary',
            onClick: () => {
              this.hide(modalId);
              if (onConfirm) onConfirm();
              resolve(true);
            }
          }
        ]
      });
    });
  },
  
  /**
   * Modale d'alerte
   */
  alert(options = {}) {
    const {
      title = 'Information',
      message = '',
      type = 'info', // info, success, warning, error
      buttonText = 'OK',
      onClose = null
    } = options;
    
    const iconMap = {
      info: 'fas fa-info-circle text-blue-500',
      success: 'fas fa-check-circle text-green-500',
      warning: 'fas fa-exclamation-triangle text-yellow-500',
      error: 'fas fa-times-circle text-red-500'
    };
    
    const icon = iconMap[type] || iconMap.info;
    
    const content = `
      <div class="flex items-start gap-4">
        <i class="${icon} text-2xl"></i>
        <p class="text-gray-700 flex-1">${message}</p>
      </div>
    `;
    
    return this.show({
      title,
      content,
      size: 'sm',
      buttons: [
        {
          text: buttonText,
          action: 'close',
          variant: 'primary',
          onClick: () => {
            if (onClose) onClose();
          }
        }
      ]
    });
  },
  
  /**
   * Modale de formulaire
   */
  form(options = {}) {
    const {
      title = 'Formulaire',
      fields = [],
      submitText = 'Enregistrer',
      cancelText = 'Annuler',
      onSubmit = null,
      onCancel = null,
      data = {}
    } = options;
    
    const formHTML = `
      <form id="modal-form" class="space-y-4">
        ${fields.map(field => this.createFormField(field, data)).join('')}
      </form>
    `;
    
    return new Promise((resolve) => {
      const modalId = this.show({
        title,
        content: formHTML,
        size: 'md',
        buttons: [
          {
            text: cancelText,
            action: 'cancel',
            variant: 'secondary',
            onClick: () => {
              this.hide(modalId);
              if (onCancel) onCancel();
              resolve(null);
            }
          },
          {
            text: submitText,
            action: 'submit',
            variant: 'primary',
            onClick: () => {
              const form = DOMUtils.select('#modal-form');
              if (form && DOMUtils.validateForm(form)) {
                const formData = DOMUtils.getFormData(form);
                this.hide(modalId);
                if (onSubmit) onSubmit(formData);
                resolve(formData);
              }
            }
          }
        ]
      });
    });
  },
  
  /**
   * Créer un champ de formulaire
   */
  createFormField(field, data = {}) {
    const {
      name,
      label,
      type = 'text',
      required = false,
      placeholder = '',
      options = [],
      value = data[name] || ''
    } = field;
    
    const requiredAttr = required ? 'required' : '';
    const requiredMark = required ? '<span class="text-red-500">*</span>' : '';
    
    let inputHTML = '';
    
    switch (type) {
      case 'select':
        inputHTML = `
          <select name="${name}" class="form-input form-select" ${requiredAttr}>
            <option value="">Sélectionner...</option>
            ${options.map(opt => `
              <option value="${opt.value}" ${opt.value === value ? 'selected' : ''}>
                ${opt.label}
              </option>
            `).join('')}
          </select>
        `;
        break;
      
      case 'textarea':
        inputHTML = `
          <textarea 
            name="${name}" 
            class="form-input form-textarea" 
            placeholder="${placeholder}"
            ${requiredAttr}
          >${value}</textarea>
        `;
        break;
      
      case 'checkbox':
        inputHTML = `
          <label class="flex items-center gap-2">
            <input 
              type="checkbox" 
              name="${name}" 
              value="1"
              ${value ? 'checked' : ''}
              ${requiredAttr}
            >
            <span>${label}</span>
          </label>
        `;
        return `<div class="form-group">${inputHTML}</div>`;
      
      default:
        inputHTML = `
          <input 
            type="${type}" 
            name="${name}" 
            class="form-input" 
            placeholder="${placeholder}"
            value="${value}"
            ${requiredAttr}
          >
        `;
    }
    
    return `
      <div class="form-group">
        <label class="form-label">
          ${label} ${requiredMark}
        </label>
        ${inputHTML}
      </div>
    `;
  }
};

// Export global
window.ModalComponent = ModalComponent;
