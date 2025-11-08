/**
 * 🎨 Composant Modal Futuriste
 */
const ModalComponent = {
  
  currentModal: null,
  
  show(config) {
    const { title, content, buttons = [], size = 'medium', onClose } = config;
    
    // Créer le container si nécessaire
    let container = DOMUtils.select('#modal-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'modal-container';
      document.body.appendChild(container);
    }
    
    const sizeClasses = {
      small: 'max-w-md',
      medium: 'max-w-2xl',
      large: 'max-w-4xl',
      full: 'max-w-6xl'
    };
    
    const buttonsHTML = buttons.map(btn => `
      <button class="btn btn-${btn.variant || 'primary'}" 
              onclick="ModalComponent.handleAction('${btn.action}')">
        ${btn.icon ? `<i class="${btn.icon}"></i>` : ''}
        ${btn.label}
      </button>
    `).join('');
    
    container.innerHTML = `
      <div class="modal-overlay" onclick="ModalComponent.close()"></div>
      <div class="modal-dialog ${sizeClasses[size]}">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close" onclick="ModalComponent.close()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          ${content}
        </div>
        ${buttons.length > 0 ? `
          <div class="modal-footer">
            ${buttonsHTML}
          </div>
        ` : ''}
      </div>
    `;
    
    container.classList.add('active');
    this.currentModal = { config, onClose };
    this.addStyles();
    
    // Focus sur le premier input
    setTimeout(() => {
      const firstInput = container.querySelector('input, textarea, select');
      if (firstInput) firstInput.focus();
    }, 100);
  },
  
  close() {
    const container = DOMUtils.select('#modal-container');
    if (container) {
      container.classList.remove('active');
      setTimeout(() => {
        container.innerHTML = '';
      }, 300);
    }
    
    if (this.currentModal?.onClose) {
      this.currentModal.onClose();
    }
    
    this.currentModal = null;
  },
  
  handleAction(action) {
    if (action === 'close') {
      this.close();
    } else if (this.currentModal?.config?.onAction) {
      this.currentModal.config.onAction(action);
    }
  },
  
  showEpreuveForm() {
    const content = `
      <form id="epreuveForm" class="modern-form">
        <div class="form-grid">
          <div class="form-group">
            <label><i class="fas fa-heading"></i> Titre *</label>
            <div class="input-wrapper">
              <input type="text" name="titre" required placeholder="Ex: Devoir de Mathématiques" class="modern-input">
            </div>
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-book"></i> Matière *</label>
            <div class="input-wrapper">
              <input type="text" name="matiere" required placeholder="Sélectionner ou saisir une matière..." 
                     list="matieres-list" class="modern-input editable-select">
              <datalist id="matieres-list">
                <option value="Mathématiques">
                <option value="Physique-Chimie">
                <option value="SVT">
                <option value="Français">
                <option value="Anglais">
                <option value="Histoire-Géo">
                <option value="Philosophie">
                <option value="Économie">
                <option value="Informatique">
                <option value="Arts Plastiques">
              </datalist>
              <i class="fas fa-chevron-down dropdown-icon"></i>
            </div>
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-layer-group"></i> Niveau *</label>
            <div class="input-wrapper">
              <input type="text" name="niveau" required placeholder="Sélectionner ou saisir un niveau..." 
                     list="niveaux-list" class="modern-input editable-select">
              <datalist id="niveaux-list">
                <option value="6ème">
                <option value="5ème">
                <option value="4ème">
                <option value="3ème">
                <option value="Seconde">
                <option value="Première">
                <option value="Terminale">
                <option value="BTS 1ère année">
                <option value="BTS 2ème année">
                <option value="Licence 1">
                <option value="Licence 2">
                <option value="Licence 3">
              </datalist>
              <i class="fas fa-chevron-down dropdown-icon"></i>
            </div>
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-school"></i> École *</label>
            <div class="input-wrapper">
              <input type="text" name="schoolName" required placeholder="Nom de l'école" class="modern-input">
            </div>
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-calendar"></i> Année *</label>
            <div class="input-wrapper">
              <input type="number" name="annee" required min="2020" max="2030" value="2024" class="modern-input">
            </div>
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-tag"></i> Catégorie *</label>
            <div class="input-wrapper">
              <input type="text" name="categorie" required placeholder="Sélectionner ou saisir une catégorie..." 
                     list="categories-list" class="modern-input editable-select">
              <datalist id="categories-list">
                <option value="Devoir">
                <option value="Examen">
                <option value="Bac Blanc">
                <option value="Concours">
                <option value="Contrôle">
                <option value="TP">
                <option value="Projet">
                <option value="Oral">
              </datalist>
              <i class="fas fa-chevron-down dropdown-icon"></i>
            </div>
          </div>
          
          <div class="form-group full-width">
            <label><i class="fas fa-user"></i> Créé par *</label>
            <div class="input-wrapper">
              <input type="text" name="createdBy" required placeholder="Votre nom" class="modern-input">
            </div>
          </div>
        </div>

        <!-- Section Upload Épreuve -->
        <div class="form-section">
          <h4><i class="fas fa-upload"></i> Fichier de l'Épreuve</h4>
          <div class="upload-zone modern-upload" id="epreuveUploadZone">
            <input type="file" id="epreuveFile" name="epreuveFile" accept=".pdf,.doc,.docx" style="display: none;">
            <div class="upload-content">
              <i class="fas fa-cloud-upload-alt upload-icon"></i>
              <p class="upload-text">Cliquez ou glissez-déposez le fichier de l'épreuve</p>
              <small class="upload-hint">Formats acceptés: PDF, DOC, DOCX (Max 10MB)</small>
            </div>
            <div class="upload-loading" id="epreuveLoading" style="display: none;">
              <div class="spinner"></div>
              <p>Upload en cours...</p>
              <div class="progress-bar">
                <div class="progress-fill" id="epreuveProgress"></div>
              </div>
            </div>
            <div class="upload-success" id="epreuveSuccess" style="display: none;">
              <i class="fas fa-check-circle success-icon"></i>
              <span class="file-name"></span>
              <span class="file-size"></span>
              <button type="button" class="remove-file" onclick="ModalComponent.removeFile('epreuve')">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Section Corrections (Optionnelles) -->
        <div class="form-section">
          <div class="section-header">
            <h4><i class="fas fa-check-circle"></i> Corrections (Optionnelles)</h4>
            <button type="button" class="add-correction-btn" onclick="ModalComponent.addCorrectionForm()">
              <i class="fas fa-plus"></i> Ajouter une correction
            </button>
          </div>
          
          <div id="correctionsContainer" class="corrections-container">
            <!-- Les corrections seront ajoutées ici dynamiquement -->
          </div>
        </div>
      </form>
    `;
    
    this.show({
      title: '📚 Nouvelle Épreuve',
      content,
      size: 'large',
      buttons: [
        { label: 'Annuler', variant: 'secondary', action: 'close' },
        { label: 'Créer', variant: 'primary', icon: 'fas fa-plus', action: 'submit' }
      ],
      onAction: async (action) => {
        if (action === 'submit') {
          await this.submitEpreuveForm();
        }
      }
    });

    // Attach event listeners after showing the modal
    setTimeout(() => {
      this.attachEpreuveFormEvents();
      console.log('🎯 Événements attachés pour le formulaire épreuve');
    }, 100);
  },
  
  showCorrectionForm() {
    const content = `
      <form id="correctionForm" class="modern-form">
        <div class="form-grid">
          <div class="form-group full-width">
            <label><i class="fas fa-heading"></i> Titre *</label>
            <input type="text" name="titre" required placeholder="Titre de la correction">
          </div>
          
          <div class="form-group full-width">
            <label><i class="fas fa-file-alt"></i> ID Épreuve *</label>
            <input type="text" name="epreuveId" required placeholder="ID de l'épreuve à corriger">
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-calendar"></i> Année *</label>
            <input type="number" name="annee" required min="2020" max="2030" value="2024">
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-star"></i> Niveau Qualité</label>
            <select name="qualityLevel">
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
              <option value="excellence">Excellence</option>
            </select>
          </div>
          
          <div class="form-section full-width">
            <h4><i class="fas fa-user-graduate"></i> Informations Correcteur *</h4>
          </div>
          
          <div class="form-group">
            <label>Nom *</label>
            <input type="text" name="correcteur_nom" required placeholder="Nom du correcteur">
          </div>
          
          <div class="form-group">
            <label>Prénom *</label>
            <input type="text" name="correcteur_prenom" required placeholder="Prénom du correcteur">
          </div>
          
          <div class="form-group full-width">
            <label>Email *</label>
            <input type="email" name="correcteur_email" required placeholder="email@example.com">
          </div>
          
          <div class="form-group full-width">
            <label><i class="fas fa-user"></i> Créé par *</label>
            <input type="text" name="createdBy" required placeholder="Votre nom">
          </div>
        </div>
      </form>
    `;
    
    this.show({
      title: '✅ Nouvelle Correction',
      content,
      size: 'large',
      buttons: [
        { label: 'Annuler', variant: 'secondary', action: 'close' },
        { label: 'Créer', variant: 'primary', icon: 'fas fa-plus', action: 'submit' }
      ],
      onAction: async (action) => {
        if (action === 'submit') {
          await this.submitCorrectionForm();
        }
      }
    });
  },
  
  async submitCorrectionForm() {
    const form = document.getElementById('correctionForm');
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    
    const formData = new FormData(form);
    const data = {
      titre: formData.get('titre'),
      epreuveId: formData.get('epreuveId'),
      annee: parseInt(formData.get('annee')),
      qualityLevel: formData.get('qualityLevel'),
      createdBy: formData.get('createdBy'),
      correcteur: {
        nom: formData.get('correcteur_nom'),
        prenom: formData.get('correcteur_prenom'),
        email: formData.get('correcteur_email')
      }
    };
    
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/corrections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      const result = await response.json();
      
      if (result.success) {
        NotificationService.success('Correction créée avec succès ! 🎉');
        this.close();
        if (window.CorrectionsPage) CorrectionsPage.loadCorrections();
      } else {
        NotificationService.error(result.message || 'Erreur lors de la création');
      }
    } catch (error) {
      NotificationService.error('Erreur serveur');
      console.error(error);
    }
  },
  
  addStyles() {
    if (document.getElementById('modal-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'modal-styles';
    style.textContent = `
      #modal-container {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s;
      }
      
      #modal-container.active {
        opacity: 1;
        visibility: visible;
      }
      
      .modal-overlay {
        position: absolute;
        inset: 0;
        background: rgba(10, 14, 39, 0.9);
        backdrop-filter: blur(10px);
      }
      
      .modal-dialog {
        position: relative;
        background: var(--bg-card);
        border: 1px solid var(--border);
        border-radius: 20px;
        box-shadow: var(--shadow), 0 0 40px rgba(99, 102, 241, 0.3);
        max-height: 90vh;
        width: 90%;
        display: flex;
        flex-direction: column;
        transform: scale(0.9);
        transition: transform 0.3s;
      }
      
      #modal-container.active .modal-dialog {
        transform: scale(1);
      }
      
      .max-w-md { max-width: 28rem; }
      .max-w-2xl { max-width: 42rem; }
      .max-w-4xl { max-width: 56rem; }
      .max-w-6xl { max-width: 72rem; }
      
      .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.5rem 2rem;
        border-bottom: 1px solid var(--border);
        background: linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(139, 92, 246, 0.05));
      }
      
      .modal-title {
        font-size: 1.5rem;
        font-weight: 700;
        margin: 0;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      
      .modal-close {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.05);
        color: var(--text-dim);
        transition: all 0.2s;
      }
      
      .modal-close:hover {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
      
      .modal-body {
        flex: 1;
        padding: 2rem;
        overflow-y: auto;
      }
      
      .modal-footer {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
        padding: 1.5rem 2rem;
        border-top: 1px solid var(--border);
        background: rgba(255, 255, 255, 0.02);
      }
      
      .modern-form {
        width: 100%;
      }
      
      .form-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1.5rem;
      }
      
      .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      
      .form-group.full-width {
        grid-column: 1 / -1;
      }
      
      .form-section {
          padding: 1.5rem;
        }

        /* Modern Input Styles */
        .modern-form .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        
        .modern-form .form-group.full-width {
          grid-column: 1 / -1;
        }
        
        .modern-form label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 0.75rem;
          font-size: 0.875rem;
        }

        .modern-form label i {
          color: #6366f1;
          width: 16px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        
        .modern-input {
          width: 100%;
          padding: 1rem 1.25rem;
          background: rgba(255, 255, 255, 0.02);
          border: 2px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: var(--text);
          font-size: 0.9375rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          backdrop-filter: blur(10px);
        }

        .modern-input::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }
        
        .modern-input:focus {
          outline: none;
          border-color: #6366f1;
          background: rgba(99, 102, 241, 0.05);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1), 
                      0 8px 25px -8px rgba(99, 102, 241, 0.3);
          transform: translateY(-1px);
        }

        .modern-input:hover:not(:focus) {
          border-color: rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.03);
        }

        .editable-select {
          padding-right: 3rem;
        }

        .dropdown-icon {
          position: absolute;
          right: 1rem;
          color: rgba(255, 255, 255, 0.5);
          pointer-events: none;
          transition: all 0.3s;
        }

        .input-wrapper:focus-within .dropdown-icon {
          color: #6366f1;
          transform: rotate(180deg);
        }

        /* Modern Upload Zones */
        .modern-upload {
          position: relative;
          border: 2px dashed rgba(99, 102, 241, 0.3);
          border-radius: 16px;
          background: rgba(99, 102, 241, 0.02);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
        }

        .modern-upload:hover {
          border-color: rgba(99, 102, 241, 0.5);
          background: rgba(99, 102, 241, 0.05);
          transform: translateY(-2px);
          box-shadow: 0 10px 25px -5px rgba(99, 102, 241, 0.2);
        }

        .modern-upload.drag-over {
          border-color: #6366f1;
          background: rgba(99, 102, 241, 0.1);
          transform: scale(1.02);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
        }

        .upload-content {
          padding: 2.5rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .upload-icon {
          font-size: 3rem;
          color: #6366f1;
          margin-bottom: 0.5rem;
          transition: all 0.3s;
        }

        .modern-upload:hover .upload-icon {
          transform: scale(1.1);
          color: #8b5cf6;
        }

        .upload-text {
          font-size: 1.1rem;
          font-weight: 600;
          color: var(--text);
          margin: 0;
        }

        .upload-hint {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.875rem;
        }

        /* Upload Loading State */
        .upload-loading {
          padding: 2rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(99, 102, 241, 0.2);
          border-top: 3px solid #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .progress-bar {
          width: 100%;
          height: 6px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
          overflow: hidden;
          margin-top: 1rem;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          border-radius: 3px;
          transition: width 0.3s ease;
          width: 0%;
        }

        /* Upload Success State */
        .upload-success {
          padding: 1.5rem;
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.3);
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .success-icon {
          color: #22c55e;
          font-size: 1.5rem;
        }

        .upload-success .file-name {
          flex: 1;
          font-weight: 600;
          color: var(--text);
        }

        .upload-success .file-size {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.875rem;
        }

        .remove-file {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .remove-file:hover {
          background: rgba(239, 68, 68, 0.2);
          transform: scale(1.1);
        }

        /* Multiple Corrections Styles */
        .add-correction-btn {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
        }

        .add-correction-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(99, 102, 241, 0.4);
        }

        .corrections-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .correction-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.5rem;
          position: relative;
        }

        .correction-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .correction-header h5 {
          margin: 0;
          color: var(--text);
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .correction-header h6 {
          margin: 0 0 1rem 0;
          color: var(--text-dim);
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
        }

        .remove-correction-btn {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border: none;
          padding: 0.5rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
        }

        .remove-correction-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          transform: scale(1.1);
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
        }

        .correcteur-section {
          margin: 1.5rem 0;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
      }
    `;
    document.head.appendChild(style);
  },

  // Enhanced form functionality
  attachEpreuveFormEvents() {
    console.log('🎯 Configuration des événements du formulaire épreuve');
    
    // Configurer l'upload pour l'épreuve
    this.setupFileUpload('epreuve');
    
    // Réinitialiser le compteur de corrections
    this.correctionCounter = 0;
    
    console.log('✅ Événements configurés pour le formulaire épreuve');
  },

  setupFileUpload(type) {
    console.log(`🔧 Configuration upload pour: ${type}`);
    
    const uploadZone = document.getElementById(`${type}UploadZone`);
    const fileInput = document.getElementById(`${type}File`);
    const uploadContent = uploadZone?.querySelector('.upload-content');
    const uploadLoading = document.getElementById(`${type}Loading`);
    const uploadSuccess = document.getElementById(`${type}Success`);
    
    console.log(`🔧 Éléments trouvés pour ${type}:`, {
      uploadZone: !!uploadZone,
      fileInput: !!fileInput,
      uploadContent: !!uploadContent,
      uploadLoading: !!uploadLoading,
      uploadSuccess: !!uploadSuccess
    });
    
    if (!uploadZone || !fileInput) {
      console.error(`❌ Éléments manquants pour ${type}:`, { uploadZone, fileInput });
      return;
    }

    // Click to select file
    uploadZone.addEventListener('click', (e) => {
      console.log(`👆 Clic sur zone upload ${type}`);
      if (!e.target.closest('.remove-file')) {
        console.log(`📁 Ouverture sélecteur de fichier ${type}`);
        fileInput.click();
      }
    });

    // Drag and drop
    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.classList.add('drag-over');
    });

    uploadZone.addEventListener('dragleave', (e) => {
      if (!uploadZone.contains(e.relatedTarget)) {
        uploadZone.classList.remove('drag-over');
      }
    });

    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        this.handleFileSelectAndUpload(files[0], type);
      }
    });

    // File input change - Upload immediately
    fileInput.addEventListener('change', (e) => {
      console.log(`📂 Changement fichier ${type}:`, e.target.files.length, 'fichier(s)');
      if (e.target.files.length > 0) {
        const file = e.target.files[0];
        console.log(`📂 Fichier sélectionné ${type}:`, file.name, file.type, file.size);
        this.handleFileSelectAndUpload(file, type);
      }
    });
  },

  async handleFileSelectAndUpload(file, type) {
    console.log(`🚀 Upload immédiat ${type} vers Google Drive:`, file.name, file.type, file.size);
    
    // Validate file (validateFile already shows error notifications)
    if (!this.validateFile(file)) {
      return; // No need for additional notification, validateFile handles it
    }

    const uploadZone = document.getElementById(`${type}UploadZone`);
    const uploadContent = uploadZone?.querySelector('.upload-content');
    const uploadLoading = document.getElementById(`${type}Loading`);
    const uploadSuccess = document.getElementById(`${type}Success`);
    const progressFill = document.getElementById(`${type}Progress`);
    
    if (!uploadZone || !uploadContent || !uploadLoading || !uploadSuccess || !progressFill) {
      console.error('❌ Éléments DOM manquants:', { uploadZone, uploadContent, uploadLoading, uploadSuccess, progressFill });
      return;
    }
    
    let progressInterval = null;
    
    try {
      // Afficher le loader
      uploadContent.style.display = 'none';
      uploadLoading.style.display = 'flex';
      uploadSuccess.style.display = 'none';
      progressFill.style.width = '0%';
      
      // Animer la progression
      let progress = 0;
      progressInterval = setInterval(() => {
        progress += Math.random() * 10 + 5;
        if (progress > 85) progress = 85;
        progressFill.style.width = progress + '%';
      }, 150);

      console.log('🚀 Upload vers Google Drive en cours...');

      // Upload vers Google Drive via /api/upload/temp
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/upload/temp', {
        method: 'POST',
        body: formData
      });
      
      if (progressInterval) clearInterval(progressInterval);
      progressFill.style.width = '100%';
      
      const result = await response.json();
      console.log('📦 Résultat upload Drive:', result);
      
      if (result.success) {
        // Afficher le succès
        setTimeout(() => {
          uploadLoading.style.display = 'none';
          uploadSuccess.style.display = 'flex';
          
          const fileNameSpan = uploadSuccess.querySelector('.file-name');
          const fileSizeSpan = uploadSuccess.querySelector('.file-size');
          
          if (fileNameSpan) fileNameSpan.textContent = file.name;
          if (fileSizeSpan) fileSizeSpan.textContent = this.formatFileSize(file.size);
          
          // Stocker les infos du fichier DÉJÀ uploadé sur Drive
          uploadZone.dataset.uploaded = 'true';
          uploadZone.dataset.fileUrl = result.data.url; // URL Google Drive
          uploadZone.dataset.fileName = file.name;
          uploadZone.dataset.driveFileId = result.data.driveFileId;
          uploadZone.uploadResult = result.data;
          
          console.log('✅ Fichier uploadé sur Drive:', result.data.url);
          NotificationService.success(`Fichier uploadé sur Google Drive ! 🎉`);
        }, 300);
      } else {
        throw new Error(result.message || 'Erreur lors de l\'upload');
      }
      
    } catch (error) {
      console.error('❌ Erreur upload Drive:', error);
      
      if (progressInterval) clearInterval(progressInterval);
      
      // Réinitialiser l'interface
      uploadLoading.style.display = 'none';
      uploadContent.style.display = 'flex';
      uploadSuccess.style.display = 'none';
      progressFill.style.width = '0%';
      
      NotificationService.error(`Erreur upload: ${error.message}`);
    }
  },

  handleFileSelect(file, type) {
    // Legacy function - now just calls the new upload function
    this.handleFileSelectAndUpload(file, type);
  },

  removeFile(type) {
    const uploadZone = document.getElementById(`${type}UploadZone`);
    const uploadContent = uploadZone.querySelector('.upload-content');
    const uploadLoading = document.getElementById(`${type}Loading`);
    const uploadSuccess = document.getElementById(`${type}Success`);
    const fileInput = document.getElementById(`${type}File`);
    const progressFill = document.getElementById(`${type}Progress`);
    
    // Reset all UI states
    uploadContent.style.display = 'flex';
    uploadLoading.style.display = 'none';
    uploadSuccess.style.display = 'none';
    progressFill.style.width = '0%';
    
    // Clear file input and data
    fileInput.value = '';
    delete uploadZone.dataset.uploaded;
    delete uploadZone.dataset.fileUrl;
    delete uploadZone.dataset.fileName;
    delete uploadZone.uploadResult;
    
    NotificationService.info(`Fichier ${type} supprimé`);
  },

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  validateFile(file) {
    console.log('🔍 Validation fichier:', {
      name: file.name,
      type: file.type,
      size: file.size
    });

    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      // WPS Office et autres alternatives
      'application/wps-office.docx',
      'application/wps-office.doc',
      'application/wps-office.pdf',
      // LibreOffice / OpenOffice
      'application/vnd.oasis.opendocument.text',
      'application/vnd.sun.xml.writer',
      // Autres formats compatibles
      'application/vnd.wordperfect',
      'application/rtf',
      'text/rtf',
      // Types génériques parfois détectés
      'application/octet-stream',
      '' // Type vide (parfois retourné pour certains fichiers)
    ];
    
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.odt', '.rtf'];
    
    // Vérifier l'extension EN PREMIER (plus fiable que le type MIME)
    const fileName = file.name.toLowerCase();
    const extensionValid = allowedExtensions.some(ext => fileName.endsWith(ext));
    
    // Vérifier le type MIME (en fallback)
    const typeValid = allowedTypes.includes(file.type) || file.type === '';
    
    // Vérifier la taille (max 10MB)
    const sizeValid = file.size <= 10 * 1024 * 1024;
    
    console.log('🔍 Résultats validation:', {
      fileName,
      fileType: file.type,
      extensionValid,
      typeValid,
      sizeValid,
      finalResult: extensionValid && sizeValid
    });
    
    // Vérifier d'abord la taille
    if (!sizeValid) {
      console.error('❌ Fichier trop volumineux:', file.size, 'bytes');
      NotificationService.error('Fichier trop volumineux. Taille maximum: 10MB');
      return false;
    }
    
    // Priorité à l'extension (plus fiable)
    if (!extensionValid) {
      console.error('❌ Extension non valide:', fileName);
      NotificationService.error('Format non supporté. Utilisez: PDF, DOC, DOCX');
      return false;
    }
    
    console.log('✅ Fichier validé avec succès');
    return true;
  },

  async submitEpreuveForm() {
    console.log('📝 Début soumission formulaire épreuve');
    
    const form = document.getElementById('epreuveForm');
    const modal = document.getElementById('modal-container');
    const submitBtn = modal.querySelector('.btn.btn-primary');
    
    if (!submitBtn) {
      console.error('❌ Bouton de soumission introuvable');
      NotificationService.error('Erreur: bouton de soumission introuvable');
      return;
    }
    
    // Afficher un loader sur le bouton
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Création en cours...';
    console.log('🔄 Loader affiché sur le bouton');
    
    try {
      const formData = new FormData(form);
      
      // SUPPRIMER tous les champs de fichiers du FormData (ils sont déjà sur Drive)
      formData.delete('epreuveFile');
      
      // Récupérer les infos du fichier épreuve DÉJÀ uploadé sur Drive
      const epreuveZone = document.getElementById('epreuveUploadZone');
      
      if (epreuveZone?.dataset.uploaded === 'true' && epreuveZone.uploadResult) {
        const fileData = epreuveZone.uploadResult;
        console.log('📁 Fichier épreuve déjà sur Drive:', fileData);
        
        // Vérifier que les données sont valides
        if (fileData.url && fileData.url !== 'undefined') {
          formData.append('epreuveFileUrl', fileData.url);
          formData.append('epreuveFileName', fileData.originalName);
          formData.append('epreuveFileType', fileData.mimetype);
          formData.append('epreuveFileSize', fileData.size);
          formData.append('epreuveDriveFileId', fileData.driveFileId);
        } else {
          console.warn('⚠️ URL fichier épreuve invalide:', fileData);
        }
      } else {
        console.warn('⚠️ Fichier épreuve non uploadé');
      }
      
      // Gérer les corrections multiples
      const correctionsContainer = document.getElementById('correctionsContainer');
      const correctionItems = correctionsContainer?.querySelectorAll('.correction-item');
      
      if (correctionItems && correctionItems.length > 0) {
        console.log(`📝 ${correctionItems.length} correction(s) à traiter`);
        
        // Indiquer qu'il y a des corrections
        formData.append('createCorrection', 'true');
        formData.append('correctionsCount', correctionItems.length);
        
        // Pour chaque correction, supprimer les fichiers et ajouter les URLs
        correctionItems.forEach((item, index) => {
          const correctionId = item.dataset.correctionId;
          
          // SUPPRIMER le champ de fichier
          formData.delete(`corrections[${correctionId}][file]`);
          
          const uploadZone = document.getElementById(`correction${correctionId}UploadZone`);
          
          if (uploadZone?.dataset.uploaded === 'true' && uploadZone.uploadResult) {
            const fileData = uploadZone.uploadResult;
            console.log(`📁 Correction #${index} déjà sur Drive:`, fileData);
            
            // Vérifier que les données sont valides
            if (fileData.url && fileData.url !== 'undefined') {
              formData.append(`corrections[${index}][fileUrl]`, fileData.url);
              formData.append(`corrections[${index}][fileName]`, fileData.originalName);
              formData.append(`corrections[${index}][fileType]`, fileData.mimetype);
              formData.append(`corrections[${index}][fileSize]`, fileData.size);
              formData.append(`corrections[${index}][driveFileId]`, fileData.driveFileId);
            } else {
              console.warn(`⚠️ URL fichier correction #${index} invalide:`, fileData);
            }
          } else {
            console.warn(`⚠️ Fichier correction #${index} non uploadé`);
          }
        });
      } else {
        formData.append('createCorrection', 'false');
      }

      console.log('🚀 Envoi de la requête...');
      
      const response = await fetch('/api/epreuves', {
        method: 'POST',
        body: formData
      });
      
      const result = await response.json();
      console.log('📝 Résultat:', result);
      
      if (result.success) {
        NotificationService.success('Épreuve créée avec succès ! 🎉');
        this.close();
        if (window.EpreuvesPage) EpreuvesPage.loadEpreuves();
      } else {
        NotificationService.error(result.message || 'Erreur lors de la création');
        // Restaurer le bouton
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    } catch (error) {
      console.error('❌ Erreur soumission:', error);
      NotificationService.error('Erreur serveur');
      // Restaurer le bouton
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  },

  // Gestion des corrections multiples
  correctionCounter: 0,

  addCorrectionForm() {
    console.log('🔧 Ajout d\'une nouvelle correction');
    
    const container = document.getElementById('correctionsContainer');
    if (!container) {
      console.error('❌ Container des corrections introuvable');
      return;
    }

    // Utiliser le compteur actuel pour l'index (commence à 0)
    const correctionIndex = this.correctionCounter;
    const correctionId = `correction_${correctionIndex}`;
    this.correctionCounter++; // Incrémenter APRES avoir utilisé la valeur
    
    const correctionHtml = `
      <div class="correction-item" id="${correctionId}" data-correction-id="${correctionIndex}">
        <div class="correction-header">
          <h5><i class="fas fa-file-alt"></i> Correction #${correctionIndex + 1}</h5>
          <button type="button" class="remove-correction-btn" onclick="ModalComponent.removeCorrectionForm('${correctionId}')">
            <i class="fas fa-trash"></i>
          </button>
        </div>
        
        <div class="form-grid">
          <div class="form-group">
            <label><i class="fas fa-heading"></i> Titre de la correction *</label>
            <div class="input-wrapper">
              <input type="text" name="corrections[${correctionIndex}][titre]" placeholder="Ex: Correction - Devoir de Mathématiques" class="modern-input">
            </div>
          </div>
          
          <div class="form-group">
            <label><i class="fas fa-star"></i> Niveau de qualité</label>
            <div class="input-wrapper">
              <input type="text" name="corrections[${correctionIndex}][qualityLevel]" placeholder="Sélectionner ou saisir un niveau..." 
                     list="quality-list-${correctionIndex}" class="modern-input editable-select" value="standard">
              <datalist id="quality-list-${correctionIndex}">
                <option value="standard">
                <option value="premium">
                <option value="expert">
                <option value="excellence">
                <option value="professionnel">
              </datalist>
              <i class="fas fa-chevron-down dropdown-icon"></i>
            </div>
          </div>
        </div>

        <!-- Informations Correcteur -->
        <div class="correcteur-section">
          <h6><i class="fas fa-user-graduate"></i> Informations du Correcteur</h6>
          <div class="form-grid">
            <div class="form-group">
              <label>Nom *</label>
              <div class="input-wrapper">
                <input type="text" name="corrections[${correctionIndex}][correcteur][nom]" placeholder="Nom du correcteur" class="modern-input">
              </div>
            </div>
            <div class="form-group">
              <label>Prénom *</label>
              <div class="input-wrapper">
                <input type="text" name="corrections[${correctionIndex}][correcteur][prenom]" placeholder="Prénom du correcteur" class="modern-input">
              </div>
            </div>
            <div class="form-group">
              <label>Email *</label>
              <div class="input-wrapper">
                <input type="email" name="corrections[${correctionIndex}][correcteur][email]" placeholder="email@exemple.com" class="modern-input">
              </div>
            </div>
            <div class="form-group">
              <label>Téléphone</label>
              <div class="input-wrapper">
                <input type="tel" name="corrections[${correctionIndex}][correcteur][telephone]" placeholder="Téléphone (optionnel)" class="modern-input">
              </div>
            </div>
          </div>
        </div>

        <!-- Upload Fichier Correction -->
        <div class="upload-zone modern-upload" id="correction${correctionIndex}UploadZone">
          <input type="file" id="correction${correctionIndex}File" name="corrections[${correctionIndex}][file]" accept=".pdf,.doc,.docx" style="display: none;">
          <div class="upload-content">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <p class="upload-text">Cliquez ou glissez-déposez le fichier de correction</p>
            <small class="upload-hint">Formats acceptés: PDF, DOC, DOCX (Max 10MB)</small>
          </div>
          <div class="upload-loading" id="correction${correctionIndex}Loading" style="display: none;">
            <div class="spinner"></div>
            <p>Upload en cours...</p>
            <div class="progress-bar">
              <div class="progress-fill" id="correction${correctionIndex}Progress"></div>
            </div>
          </div>
          <div class="upload-success" id="correction${correctionIndex}Success" style="display: none;">
            <i class="fas fa-check-circle success-icon"></i>
            <span class="file-name"></span>
            <span class="file-size"></span>
            <button type="button" class="remove-file" onclick="ModalComponent.removeFile('correction${correctionIndex}')">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <div class="form-group full-width">
          <label><i class="fas fa-comment"></i> Commentaire sur la correction</label>
          <textarea name="corrections[${correctionIndex}][commentaire]" rows="3" placeholder="Commentaires ou notes sur cette correction..."></textarea>
        </div>
      </div>
    `;
    
    container.insertAdjacentHTML('beforeend', correctionHtml);
    
    // Configurer l'upload pour cette nouvelle correction
    setTimeout(() => {
      this.setupFileUpload(`correction${correctionIndex}`);
      console.log(`✅ Correction #${correctionIndex} ajoutée et configurée`);
    }, 100);
  },

  removeCorrectionForm(correctionId) {
    console.log(`🗑️ Suppression de la correction: ${correctionId}`);
    const correctionElement = document.getElementById(correctionId);
    if (correctionElement) {
      correctionElement.remove();
      console.log(`✅ Correction ${correctionId} supprimée`);
    }
  }
};

window.ModalComponent = ModalComponent;
