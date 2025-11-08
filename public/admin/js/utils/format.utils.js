/**
 * Utilitaires de formatage pour l'interface d'administration
 */
const FormatUtils = {
  
  /**
   * Formater une date
   */
  formatDate(date, options = {}) {
    if (!date) return '-';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '-';
    
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options
    };
    
    return d.toLocaleDateString('fr-FR', defaultOptions);
  },
  
  /**
   * Formater une date et heure
   */
  formatDateTime(date, options = {}) {
    if (!date) return '-';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '-';
    
    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...options
    };
    
    return d.toLocaleDateString('fr-FR', defaultOptions);
  },
  
  /**
   * Formater une date relative (il y a X temps)
   */
  formatRelativeTime(date) {
    if (!date) return '-';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '-';
    
    const now = new Date();
    const diffMs = now - d;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffSec < 60) return 'À l\'instant';
    if (diffMin < 60) return `Il y a ${diffMin} min`;
    if (diffHour < 24) return `Il y a ${diffHour}h`;
    if (diffDay < 7) return `Il y a ${diffDay}j`;
    
    return this.formatDate(date);
  },
  
  /**
   * Formater une taille de fichier
   */
  formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  },
  
  /**
   * Formater un nombre
   */
  formatNumber(number, options = {}) {
    if (number === null || number === undefined) return '-';
    
    const defaultOptions = {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
      ...options
    };
    
    return new Intl.NumberFormat('fr-FR', defaultOptions).format(number);
  },
  
  /**
   * Formater un pourcentage
   */
  formatPercentage(value, total) {
    if (!value || !total || total === 0) return '0%';
    
    const percentage = (value / total) * 100;
    return `${Math.round(percentage)}%`;
  },
  
  /**
   * Formater un statut avec badge
   */
  formatStatus(status) {
    const statusMap = {
      'active': { label: 'Actif', class: 'badge-success' },
      'archived': { label: 'Archivé', class: 'badge-secondary' },
      'draft': { label: 'Brouillon', class: 'badge-warning' }
    };
    
    const statusInfo = statusMap[status] || { label: status, class: 'badge-secondary' };
    
    return `<span class="badge ${statusInfo.class}">${statusInfo.label}</span>`;
  },
  
  /**
   * Formater un niveau de qualité
   */
  formatQualityLevel(level) {
    const qualityMap = {
      'excellent': { label: 'Excellent', class: 'badge-success', icon: '★★★★★' },
      'good': { label: 'Bon', class: 'badge-primary', icon: '★★★★☆' },
      'average': { label: 'Moyen', class: 'badge-warning', icon: '★★★☆☆' },
      'poor': { label: 'Faible', class: 'badge-danger', icon: '★★☆☆☆' }
    };
    
    const quality = qualityMap[level] || { label: level, class: 'badge-secondary', icon: '☆☆☆☆☆' };
    
    return `<span class="badge ${quality.class}" title="${quality.icon}">${quality.label}</span>`;
  },
  
  /**
   * Formater une matière avec couleur
   */
  formatMatiere(matiere) {
    if (!matiere) return '-';
    
    const matiereClass = matiere.toLowerCase()
      .replace(/[àáâãäå]/g, 'a')
      .replace(/[èéêë]/g, 'e')
      .replace(/[ìíîï]/g, 'i')
      .replace(/[òóôõö]/g, 'o')
      .replace(/[ùúûü]/g, 'u')
      .replace(/[ç]/g, 'c')
      .replace(/\s+/g, '');
    
    return `<span class="badge badge-primary matiere-${matiereClass}">${matiere}</span>`;
  },
  
  /**
   * Formater un niveau scolaire
   */
  formatNiveau(niveau) {
    if (!niveau) return '-';
    
    const niveauClass = niveau.toLowerCase()
      .replace(/[àáâãäå]/g, 'a')
      .replace(/[èéêë]/g, 'e')
      .replace(/[ìíîï]/g, 'i')
      .replace(/[òóôõö]/g, 'o')
      .replace(/[ùúûü]/g, 'u')
      .replace(/\s+/g, '');
    
    return `<span class="badge badge-secondary niveau-${niveauClass}">${niveau}</span>`;
  },
  
  /**
   * Tronquer un texte
   */
  truncate(text, maxLength = 50) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    
    return text.substring(0, maxLength) + '...';
  },
  
  /**
   * Capitaliser la première lettre
   */
  capitalize(text) {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  },
  
  /**
   * Formater un nom de fichier
   */
  formatFileName(fileName) {
    if (!fileName) return '-';
    
    const maxLength = 30;
    if (fileName.length <= maxLength) return fileName;
    
    const extension = fileName.split('.').pop();
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
    const truncatedName = nameWithoutExt.substring(0, maxLength - extension.length - 4);
    
    return `${truncatedName}...${extension}`;
  },
  
  /**
   * Formater une durée en minutes
   */
  formatDuration(minutes) {
    if (!minutes || minutes === 0) return '-';
    
    if (minutes < 60) {
      return `${minutes} min`;
    }
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (remainingMinutes === 0) {
      return `${hours}h`;
    }
    
    return `${hours}h${remainingMinutes}`;
  },
  
  /**
   * Formater un score ou une note
   */
  formatScore(score, maxScore = 20) {
    if (score === null || score === undefined) return '-';
    
    return `${this.formatNumber(score)}/${maxScore}`;
  },
  
  /**
   * Échapper le HTML
   */
  escapeHtml(text) {
    if (!text) return '';
    
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },
  
  /**
   * Formater une liste d'éléments
   */
  formatList(items, separator = ', ') {
    if (!Array.isArray(items) || items.length === 0) return '-';
    
    return items.filter(item => item).join(separator);
  },
  
  /**
   * Formater un nombre de téléchargements
   */
  formatDownloadCount(count) {
    if (!count || count === 0) return 'Aucun téléchargement';
    if (count === 1) return '1 téléchargement';
    
    return `${this.formatNumber(count)} téléchargements`;
  }
};

// Export global
window.FormatUtils = FormatUtils;
