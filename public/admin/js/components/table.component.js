/**
 * Composant Table réutilisable avec pagination et tri
 */
const TableComponent = {
  
  /**
   * Créer un tableau
   */
  create(containerId, options = {}) {
    const {
      columns = [],
      data = [],
      pagination = null,
      sortable = true,
      selectable = false,
      actions = [],
      emptyMessage = 'Aucune donnée disponible',
      loading = false,
      onSort = null,
      onSelect = null,
      onAction = null
    } = options;
    
    const container = DOMUtils.select(containerId);
    if (!container) return;
    
    const tableId = `table-${Date.now()}`;
    
    const tableHTML = `
      <div class="table-wrapper" id="${tableId}">
        ${loading ? this.createLoader() : ''}
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                ${selectable ? '<th class="w-12"><input type="checkbox" id="select-all"></th>' : ''}
                ${columns.map(col => this.createHeaderCell(col, sortable)).join('')}
                ${actions.length > 0 ? '<th class="w-32">Actions</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${data.length > 0 ? 
                data.map(row => this.createRow(row, columns, selectable, actions)).join('') :
                this.createEmptyRow(columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0), emptyMessage)
              }
            </tbody>
          </table>
        </div>
        ${pagination ? this.createPagination(pagination) : ''}
      </div>
    `;
    
    DOMUtils.setHTML(container, tableHTML);
    
    // Lier les événements
    this.bindTableEvents(tableId, { onSort, onSelect, onAction, selectable, sortable });
    
    return tableId;
  },
  
  /**
   * Créer une cellule d'en-tête
   */
  createHeaderCell(column, sortable) {
    const { key, label, sortable: colSortable = true, width = '' } = column;
    const canSort = sortable && colSortable;
    const widthClass = width ? `w-${width}` : '';
    
    return `
      <th class="${widthClass} ${canSort ? 'cursor-pointer hover:bg-gray-100' : ''}" 
          ${canSort ? `data-sort="${key}"` : ''}>
        <div class="flex items-center gap-2">
          <span>${label}</span>
          ${canSort ? '<i class="fas fa-sort text-gray-400 text-xs"></i>' : ''}
        </div>
      </th>
    `;
  },
  
  /**
   * Créer une ligne de données
   */
  createRow(row, columns, selectable, actions) {
    const rowId = row.id || Math.random().toString(36).substr(2, 9);
    
    return `
      <tr data-row-id="${rowId}">
        ${selectable ? `<td><input type="checkbox" class="row-select" value="${rowId}"></td>` : ''}
        ${columns.map(col => this.createCell(row, col)).join('')}
        ${actions.length > 0 ? this.createActionsCell(rowId, actions) : ''}
      </tr>
    `;
  },
  
  /**
   * Créer une cellule de données
   */
  createCell(row, column) {
    const { key, render, align = 'left' } = column;
    let value = row[key];
    
    // Utiliser la fonction de rendu personnalisée si disponible
    if (render && typeof render === 'function') {
      value = render(value, row);
    } else if (value === null || value === undefined) {
      value = '-';
    }
    
    const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : '';
    
    return `<td class="${alignClass}">${value}</td>`;
  },
  
  /**
   * Créer la cellule d'actions
   */
  createActionsCell(rowId, actions) {
    const actionsHTML = actions.map(action => {
      const { key, label, icon, variant = 'secondary', condition } = action;
      
      // Vérifier la condition si elle existe
      if (condition && typeof condition === 'function' && !condition(rowId)) {
        return '';
      }
      
      return `
        <button class="btn btn-${variant} btn-sm" data-action="${key}" data-row-id="${rowId}" title="${label}">
          ${icon ? `<i class="${icon}"></i>` : label}
        </button>
      `;
    }).join('');
    
    return `<td><div class="flex gap-1">${actionsHTML}</div></td>`;
  },
  
  /**
   * Créer une ligne vide
   */
  createEmptyRow(colspan, message) {
    return `
      <tr>
        <td colspan="${colspan}" class="text-center py-8 text-gray-500">
          <i class="fas fa-inbox text-2xl mb-2 block"></i>
          ${message}
        </td>
      </tr>
    `;
  },
  
  /**
   * Créer la pagination
   */
  createPagination(pagination) {
    const { cursor, nextCursor, hasMore, total, limit } = pagination;
    const currentPage = Math.floor(cursor / limit) + 1;
    const totalPages = total ? Math.ceil(total / limit) : '?';
    
    return `
      <div class="flex items-center justify-between p-4 border-t border-gray-200">
        <div class="text-sm text-gray-600">
          ${total ? `${total} éléments au total` : 'Pagination par curseur'}
        </div>
        <div class="flex items-center gap-2">
          <button 
            class="btn btn-secondary btn-sm" 
            data-pagination="prev" 
            ${cursor === 0 ? 'disabled' : ''}
          >
            <i class="fas fa-chevron-left"></i>
            Précédent
          </button>
          
          <span class="text-sm text-gray-600 px-3">
            Page ${currentPage}${total ? ` / ${totalPages}` : ''}
          </span>
          
          <button 
            class="btn btn-secondary btn-sm" 
            data-pagination="next" 
            ${!hasMore ? 'disabled' : ''}
          >
            Suivant
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    `;
  },
  
  /**
   * Créer un loader
   */
  createLoader() {
    return `
      <div class="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
        <div class="flex items-center gap-2">
          <div class="spinner"></div>
          <span>Chargement...</span>
        </div>
      </div>
    `;
  },
  
  /**
   * Lier les événements du tableau
   */
  bindTableEvents(tableId, options = {}) {
    const { onSort, onSelect, onAction, selectable, sortable } = options;
    const table = DOMUtils.select(`#${tableId}`);
    if (!table) return;
    
    // Tri des colonnes
    if (sortable && onSort) {
      const sortHeaders = table.querySelectorAll('[data-sort]');
      sortHeaders.forEach(header => {
        DOMUtils.on(header, 'click', () => {
          const sortKey = header.getAttribute('data-sort');
          const icon = header.querySelector('i');
          
          // Réinitialiser les autres icônes
          sortHeaders.forEach(h => {
            const i = h.querySelector('i');
            if (i && h !== header) {
              i.className = 'fas fa-sort text-gray-400 text-xs';
            }
          });
          
          // Basculer l'ordre de tri
          let sortOrder = 'asc';
          if (icon.classList.contains('fa-sort-up')) {
            sortOrder = 'desc';
            icon.className = 'fas fa-sort-down text-primary-color text-xs';
          } else {
            sortOrder = 'asc';
            icon.className = 'fas fa-sort-up text-primary-color text-xs';
          }
          
          onSort(sortKey, sortOrder);
        });
      });
    }
    
    // Sélection des lignes
    if (selectable && onSelect) {
      // Sélection globale
      const selectAll = table.querySelector('#select-all');
      if (selectAll) {
        DOMUtils.on(selectAll, 'change', (e) => {
          const checkboxes = table.querySelectorAll('.row-select');
          checkboxes.forEach(cb => {
            cb.checked = e.target.checked;
          });
          
          const selectedIds = Array.from(checkboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value);
          
          onSelect(selectedIds);
        });
      }
      
      // Sélection individuelle
      const rowSelects = table.querySelectorAll('.row-select');
      rowSelects.forEach(checkbox => {
        DOMUtils.on(checkbox, 'change', () => {
          const selectedIds = Array.from(rowSelects)
            .filter(cb => cb.checked)
            .map(cb => cb.value);
          
          // Mettre à jour le checkbox "Tout sélectionner"
          if (selectAll) {
            selectAll.checked = selectedIds.length === rowSelects.length;
            selectAll.indeterminate = selectedIds.length > 0 && selectedIds.length < rowSelects.length;
          }
          
          onSelect(selectedIds);
        });
      });
    }
    
    // Actions sur les lignes
    if (onAction) {
      const actionButtons = table.querySelectorAll('[data-action]');
      actionButtons.forEach(button => {
        DOMUtils.on(button, 'click', () => {
          const action = button.getAttribute('data-action');
          const rowId = button.getAttribute('data-row-id');
          onAction(action, rowId);
        });
      });
    }
    
    // Pagination
    const paginationButtons = table.querySelectorAll('[data-pagination]');
    paginationButtons.forEach(button => {
      DOMUtils.on(button, 'click', () => {
        const direction = button.getAttribute('data-pagination');
        DOMUtils.trigger(table, 'pagination', { direction });
      });
    });
  },
  
  /**
   * Mettre à jour les données du tableau
   */
  updateData(tableId, data, pagination = null) {
    const table = DOMUtils.select(`#${tableId}`);
    if (!table) return;
    
    const tbody = table.querySelector('tbody');
    const columns = this.getColumnsFromTable(table);
    const actions = this.getActionsFromTable(table);
    const selectable = !!table.querySelector('#select-all');
    
    if (tbody) {
      if (data.length > 0) {
        DOMUtils.setHTML(tbody, 
          data.map(row => this.createRow(row, columns, selectable, actions)).join('')
        );
      } else {
        const colspan = columns.length + (selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0);
        DOMUtils.setHTML(tbody, this.createEmptyRow(colspan, 'Aucune donnée disponible'));
      }
      
      // Rebind les événements pour les nouvelles lignes
      this.bindTableEvents(tableId, { selectable, onAction: true });
    }
    
    // Mettre à jour la pagination
    if (pagination) {
      const paginationContainer = table.querySelector('.flex.items-center.justify-between');
      if (paginationContainer) {
        DOMUtils.setHTML(paginationContainer, this.createPagination(pagination));
      }
    }
  },
  
  /**
   * Afficher/masquer le loader
   */
  setLoading(tableId, loading = true) {
    const table = DOMUtils.select(`#${tableId}`);
    if (!table) return;
    
    let loader = table.querySelector('.absolute.inset-0');
    
    if (loading && !loader) {
      table.style.position = 'relative';
      table.insertAdjacentHTML('afterbegin', this.createLoader());
    } else if (!loading && loader) {
      DOMUtils.remove(loader);
    }
  },
  
  /**
   * Obtenir les colonnes depuis le tableau existant
   */
  getColumnsFromTable(table) {
    // Cette méthode devrait être améliorée pour extraire les vraies colonnes
    // Pour l'instant, retourne un tableau vide
    return [];
  },
  
  /**
   * Obtenir les actions depuis le tableau existant
   */
  getActionsFromTable(table) {
    // Cette méthode devrait être améliorée pour extraire les vraies actions
    // Pour l'instant, retourne un tableau vide
    return [];
  }
};

// Export global
window.TableComponent = TableComponent;
