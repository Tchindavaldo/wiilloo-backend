/**
 * Module de regroupement d'épreuves
 * 
 * Stratégie de pagination :
 * - Pagination globale : Firebase startAfter pour naviguer entre les groupes
 * - Pagination horizontale : groupOffset pour naviguer dans les épreuves d'un groupe
 * - Respect strict de groupsLimit et itemsPerGroup à chaque page
 */

/**
 * Crée une clé de regroupement basée sur les champs spécifiés
 * @param {Object} epreuve - L'épreuve à grouper
 * @param {Array<string>} groupFields - Liste des champs de regroupement
 * @returns {string} - Clé de regroupement unique
 */
function createGroupKey(epreuve, groupFields) {
  return groupFields
    .map(field => epreuve[field] || 'undefined')
    .join('|');
}

/**
 * Regroupe les épreuves par les champs spécifiés
 * @param {Array} epreuves - Liste des épreuves à grouper
 * @param {Array<string>} groupFields - Champs de regroupement (ex: ['schoolName', 'classe'])
 * @returns {Map} - Map des groupes {key: {fields, epreuves: []}}
 */
function groupEpreuves(epreuves, groupFields) {
  const groupsMap = new Map();
  
  epreuves.forEach(epreuve => {
    const groupKey = createGroupKey(epreuve, groupFields);
    
    if (!groupsMap.has(groupKey)) {
      groupsMap.set(groupKey, {
        key: groupKey,
        fields: {},
        epreuves: []
      });
      
      // Stocker les valeurs des champs de regroupement
      groupFields.forEach(field => {
        groupsMap.get(groupKey).fields[field] = epreuve[field] || null;
      });
    }
    
    groupsMap.get(groupKey).epreuves.push(epreuve);
  });
  
  // Convertir en array et trier pour garantir un ordre cohérent
  return Array.from(groupsMap.values()).sort((a, b) => a.key.localeCompare(b.key));
}



/**
 * Prépare les groupes pour l'affichage sur une page
 * Simplement limite le nombre de groupes et tronque les épreuves selon itemsPerGroup
 * 
 * @param {Array} allGroups - Tous les groupes disponibles
 * @param {number} itemsPerGroup - Nombre d'items max par groupe
 * @param {number} groupsLimit - Nombre de groupes max par page
 * @param {Object} paginationState - État (pour compatibilité, peu utilisé)
 * @param {boolean} firebaseHasMore - Si Firebase a encore des documents à paginer
 * @returns {Object} - {groupsForPage: [], nextPaginationState: {}, hasMore: boolean}
 */
function selectGroupsForPage(allGroups, itemsPerGroup, groupsLimit, paginationState = {}, firebaseHasMore = true) {
  const { round = 0, groupOffsets = {} } = paginationState;
  
  console.log(`\n=== PRÉPARATION DES GROUPES (Pagination globale) ===`);
  console.log(`Items par groupe: ${itemsPerGroup}, Groupes max par page: ${groupsLimit}`);
  console.log(`Groupes déjà affichés: ${Object.keys(groupOffsets).length}`);
  
  // IMPORTANT: Filtrer les groupes déjà affichés pour éviter la duplication
  const newGroups = allGroups.filter(group => {
    // Un groupe est "nouveau" s'il n'est pas dans groupOffsets
    return !(group.key in groupOffsets);
  });
  
  console.log(`Groupes disponibles: ${allGroups.length}, Nouveaux groupes (non affichés): ${newGroups.length}`);
  
  // Préparer les nouveaux groupes avec offset 0 (pagination horizontale gère les offsets)
  const groupsWithData = newGroups.map(group => {
    const currentOffset = 0; // Toujours 0 car pagination horizontale gère le reste
    const epreuvesForThisPage = group.epreuves.slice(0, itemsPerGroup);
    
    return {
      ...group,
      currentOffset,
      remainingCount: Math.max(0, group.epreuves.length - itemsPerGroup),
      epreuvesForThisPage
    };
  });
  
  // IMPORTANT: Si Firebase n'a plus de documents (firebaseHasMore = false),
  // afficher TOUS les groupes restants pour garantir qu'aucun ne sera perdu
  const effectiveLimit = firebaseHasMore ? groupsLimit : newGroups.length;
  console.log(`Limite effective: ${effectiveLimit} (Firebase hasMore: ${firebaseHasMore})`);
  
  // Limiter au nombre de groupes demandés (ou tous si dernière page Firebase)
  const groupsForPage = groupsWithData.slice(0, effectiveLimit);
  
  console.log(`Groupes sélectionnés pour cette page: ${groupsForPage.length}`);
  
  // Calculer les offsets pour le prochain appel (tracking des groupes affichés)
  const nextGroupOffsets = { ...groupOffsets }; // Garder l'historique
  groupsForPage.forEach(group => {
    nextGroupOffsets[group.key] = group.epreuvesForThisPage.length;
  });
  
  // hasMore = Firebase dira s'il reste des documents
  // Ici on indique juste s'il reste des nouveaux groupes dans cette réponse
  const hasMore = newGroups.length > groupsLimit;
  
  return {
    groupsForPage,
    nextPaginationState: {
      round: round + 1,
      groupOffsets: nextGroupOffsets
    },
    hasMore
  };
}

/**
 * Formatte les groupes pour la réponse API
 * @param {Array} groupsForPage - Groupes sélectionnés pour la page
 * @param {Array<string>} groupFields - Champs de regroupement
 * @param {number} itemsPerGroup - Nombre d'items par groupe
 * @param {number} timestamp - Timestamp pour les IDs
 * @returns {Array} - Groupes formatés pour l'API
 */
function formatGroupsForResponse(groupsForPage, groupFields, itemsPerGroup, timestamp) {
  return groupsForPage.map((group, index) => {
    const randomPart = Math.random().toString(36).substring(2, 10);
    const groupId = `firebase_${groupFields.join('_')}_${timestamp}_${randomPart}`;
    
    // Calculer le nombre réel d'épreuves affichées sur cette page
    const shownOnThisPage = group.epreuvesForThisPage.length;
    const totalInGroup = group.epreuves.length;
    const nextOffset = group.currentOffset + shownOnThisPage;
    const remainingAfterThis = Math.max(0, totalInGroup - nextOffset);
    
    const groupItem = {
      id: groupId,
      groupBy: groupFields,
      groupKey: group.key,
      groupFields: group.fields,
      epreuves: [],
      _meta: {
        currentOffset: group.currentOffset,
        totalInGroup: totalInGroup,
        remainingAfterThis: remainingAfterThis,
        hasMore: remainingAfterThis > 0,
        nextCursor: remainingAfterThis > 0 ? nextOffset : null,
        horizontalPagination: {
          hasMore: remainingAfterThis > 0,
          nextCursor: remainingAfterThis > 0 ? nextOffset : null
        }
      }
    };
    
    // Remplir avec les épreuves (compléter avec null si nécessaire)
    for (let i = 0; i < itemsPerGroup; i++) {
      if (i < shownOnThisPage) {
        groupItem.epreuves.push(group.epreuvesForThisPage[i]);
      } else {
        groupItem.epreuves.push(null);
      }
    }
    
    console.log(`Groupe ${index + 1}: ${group.key} (${shownOnThisPage}/${itemsPerGroup} épreuves, offset: ${group.currentOffset}, restant: ${remainingAfterThis})`);
    
    return groupItem;
  });
}

module.exports = {
  createGroupKey,
  groupEpreuves,
  selectGroupsForPage,
  formatGroupsForResponse
};
