/**
 * Module de gestion de l'état de pagination circulaire
 * 
 * Gère l'encodage/décodage de l'état de pagination pour la pagination circulaire
 * Format: {round: 0, groupOffsets: {groupKey1: offset1, groupKey2: offset2, ...}}
 */

/**
 * Encode l'état de pagination en string pour passer dans l'URL
 * @param {Object} paginationState - {round, groupOffsets}
 * @returns {string} - État encodé en base64
 */
function encodePaginationState(paginationState) {
  if (!paginationState || Object.keys(paginationState.groupOffsets || {}).length === 0) {
    console.log('\n🔍 encodePaginationState appelé: État vide, retourne chaîne vide');
    return '';
  }
  
  console.log('\n🔍 encodePaginationState appelé:', {
    paginationState,
    hasState: !!paginationState,
    groupOffsets: paginationState.groupOffsets,
    offsetsCount: Object.keys(paginationState.groupOffsets || {}).length
  });
  
  // Encoder en base64 URL-safe pour éviter les problèmes avec + et / dans les URLs
  const encoded = Buffer.from(JSON.stringify(paginationState))
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
  
  console.log(`✅ État encodé (URL-safe): ${encoded.substring(0, 50)}...`);
  
  return encoded;
}

/**
 * Décode l'état de pagination depuis une string
 * @param {string} encodedState - État encodé en base64
 * @returns {Object} - {round: 0, groupOffsets: {}}
 */
function decodePaginationState(encodedState) {
  if (!encodedState || encodedState === '') {
    console.log('\n🔍 decodePaginationState: État vide, retourne état par défaut');
    return { round: 0, groupOffsets: {} };
  }
  
  try {
    console.log(`\n🔍 decodePaginationState appelé, longueur: ${encodedState.length}`);
    
    // Décoder depuis base64 URL-safe : restaurer + et / et ajouter le padding =
    let base64 = encodedState
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    
    // Ajouter le padding = si nécessaire
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    
    const decoded = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
    console.log(`✅ État décodé:`, {
      round: decoded.round,
      offsetsCount: Object.keys(decoded.groupOffsets || {}).length
    });
    return decoded;
  } catch (error) {
    console.error('Erreur lors du décodage de l\'état de pagination:', error);
    console.error('État encodé reçu:', encodedState.substring(0, 100));
    return { round: 0, groupOffsets: {} };
  }
}

/**
 * Calcule le cursor basé sur le nombre total d'éléments affichés
 * @param {Object} paginationState - État de pagination
 * @param {number} itemsPerGroup - Nombre d'items par groupe
 * @returns {number} - Cursor (nombre total d'items affichés)
 */
function calculateCursor(paginationState, itemsPerGroup) {
  const { groupOffsets = {} } = paginationState;
  
  // Calculer le total d'items affichés jusqu'à présent
  const totalItemsShown = Object.values(groupOffsets).reduce((sum, offset) => sum + offset, 0);
  
  return totalItemsShown;
}

/**
 * Détermine le lastDocId à partir des groupes affichés sur la page
 * @param {Array} groupsForPage - Groupes formatés pour la réponse
 * @returns {Object|null} - {id, data} du dernier document affiché
 */
function getLastDocFromGroups(groupsForPage) {
  if (!groupsForPage || groupsForPage.length === 0) {
    return null;
  }
  
  // Trouver le dernier document non-null dans le dernier groupe
  for (let i = groupsForPage.length - 1; i >= 0; i--) {
    const group = groupsForPage[i];
    const epreuves = group.epreuves || [];
    
    for (let j = epreuves.length - 1; j >= 0; j--) {
      const epreuve = epreuves[j];
      if (epreuve !== null) {
        return {
          id: epreuve.id,
          data: epreuve
        };
      }
    }
  }
  
  return null;
}

/**
 * Calcule les paramètres pour la page suivante
 * @param {Object} currentParams - Paramètres actuels {cursor, paginationState, ...}
 * @param {Object} nextPaginationState - Nouvel état de pagination
 * @param {number} itemsPerGroup - Items par groupe
 * @param {Object} lastDoc - Dernier document affiché
 * @returns {Object|null} - Paramètres pour la prochaine page ou null si fin
 */
function calculateNextPageParams(currentParams, nextPaginationState, itemsPerGroup, lastDoc) {
  const nextCursor = calculateCursor(nextPaginationState, itemsPerGroup);
  const encodedState = encodePaginationState(nextPaginationState);
  
  const params = {
    cursor: nextCursor,
    paginationState: encodedState,
    lastDocId: lastDoc ? lastDoc.id : null,
    // Conserver les autres paramètres de filtrage/tri
    limit: currentParams.limit,
    sort: currentParams.sort,
    matiere: currentParams.matiere,
    niveau: currentParams.niveau,
    categorie: currentParams.categorie,
    annee: currentParams.annee,
    schoolName: currentParams.schoolName,
    search: currentParams.search,
    createdBy: currentParams.createdBy,
    status: currentParams.status,
    // Paramètres de regroupement
    groupBy: currentParams.groupBy,
    itemsPerGroup: currentParams.itemsPerGroup,
    groupsLimit: currentParams.groupsLimit
  };
  
  console.log('\n📦 calculateNextPageParams retourne:', {
    hasPaginationState: !!params.paginationState,
    paginationStateLength: params.paginationState?.length || 0,
    paginationStatePreview: params.paginationState?.substring(0, 30) + '...',
    cursor: params.cursor,
    lastDocId: params.lastDocId
  });
  
  return params;
}

/**
 * Log l'état de pagination pour le débogage
 * @param {Object} paginationState - État de pagination
 * @param {string} label - Label pour le log
 */
function logPaginationState(paginationState, label = 'État de pagination') {
  const { round, groupOffsets } = paginationState;
  const groupCount = Object.keys(groupOffsets).length;
  const totalOffset = Object.values(groupOffsets).reduce((sum, offset) => sum + offset, 0);
  
  console.log(`\n📊 ${label}:`);
  console.log(`   Round: ${round}`);
  console.log(`   Groupes trackés: ${groupCount}`);
  console.log(`   Total items affichés: ${totalOffset}`);
  
  if (groupCount > 0 && groupCount <= 10) {
    console.log('   Détails des offsets par groupe:');
    Object.entries(groupOffsets).forEach(([key, offset]) => {
      console.log(`     - ${key}: ${offset}`);
    });
  }
}

module.exports = {
  encodePaginationState,
  decodePaginationState,
  calculateCursor,
  getLastDocFromGroups,
  calculateNextPageParams,
  logPaginationState
};
