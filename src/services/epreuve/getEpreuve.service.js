const { db, collections } = require('../../config/firebase.config');

// Modules helpers pour pagination circulaire et regroupement dynamique
const {
  groupEpreuves,
  selectGroupsForPage,
  formatGroupsForResponse
} = require('../../helpers/grouping.helper');

const {
  applyCompositeSort,
  getGroupFields,
  isIndexRequired
} = require('../../helpers/firebase-index.helper');

const {
  decodePaginationState,
  getLastDocFromGroups,
  calculateNextPageParams,
  logPaginationState
} = require('../../helpers/pagination-state.helper');

/**
 * Service pour récupérer une épreuve par son ID
 * @param {string} epreuveId - ID de l'épreuve à récupérer
 * @returns {Object} - Résultat de l'opération avec statut et données
 */
exports.getEpreuveByIdService = async (epreuveId) => {
  try {
    if (!epreuveId) {
      return { success: false, message: 'ID de l\'épreuve non fourni' };
    }

    const epreuveDoc = await db.collection(collections.epreuves).doc(epreuveId).get();

    if (!epreuveDoc.exists) {
      return { success: false, message: 'Épreuve non trouvée', found: false };
    }

    const epreuveData = { id: epreuveDoc.id, ...epreuveDoc.data() };

    return { success: true, data: epreuveData, found: true };
  } catch (error) {
    console.error('Erreur dans getEpreuveByIdService:', error);
    return { success: false, message: error.message || 'Une erreur est survenue' };
  }
};

/**
 * Service pour récupérer toutes les épreuves avec pagination cursor-based
 * Logique inspirée de yuunna-backend pour gérer les grandes quantités de données
 * @param {Object} options - Options de pagination et filtrage
 * @returns {Object} - Résultat avec items groupés par 18 et pagination
 */
exports.getEpreuvesService = async (options = {}) => {
  try {
    console.log('=== DÉBUT getEpreuvesService ===');
    console.log('Paramètres reçus:', {
      limit: options.limit,
      cursor: options.cursor,
      sort: options.sort,
      matiere: options.matiere,
      niveau: options.niveau,
      categorie: options.categorie,
      annee: options.annee,
      schoolName: options.schoolName,
      search: options.search,
      createdBy: options.createdBy,
      status: options.status,
      lastDocId: options.lastDocId,
      lastDocData: options.lastDocData ? 'présent' : 'absent',
      // Nouveaux paramètres de regroupement
      groupBy: options.groupBy,
      itemsPerGroup: options.itemsPerGroup,
      groupsLimit: options.groupsLimit,
      groupOffset: options.groupOffset,
    });

    // Paramètres de pagination et regroupement
    const limit = parseInt(options.limit) || 18;
    const cursor = options.cursor ? parseInt(options.cursor) : 0;
    
    // Paramètres de regroupement
    const groupBy = options.groupBy; // Champ(s) par lequel regrouper (ex: 'schoolName', 'matiere', 'schoolName,matiere')
    const itemsPerGroup = parseInt(options.itemsPerGroup) || 4; // Nombre d'éléments par groupe
    const groupsLimit = parseInt(options.groupsLimit) || 18; // Nombre de groupes à retourner
    const groupOffset = parseInt(options.groupOffset) || 0; // Offset au sein d'un groupe spécifique (pour pagination horizontale)
    
    // Si regroupement activé, ajuster la limite pour récupérer assez d'éléments
    const isGroupingEnabled = groupBy && groupBy.trim() !== '';
    const actualLimit = isGroupingEnabled ? (groupsLimit * itemsPerGroup * 2) : limit; // x2 pour avoir une marge
    
    // État de pagination circulaire (pour le regroupement avancé)
    const paginationState = isGroupingEnabled ? decodePaginationState(options.paginationState) : null;
    if (paginationState) {
      logPaginationState(paginationState, 'État de pagination reçu');
    }
    
    // Extraire les champs de regroupement
    const groupFields = isGroupingEnabled ? getGroupFields(groupBy) : [];
    console.log(`Champs de regroupement: ${groupFields.join(', ')}`);
    
    // Vérifier si un index composite est requis
    if (isGroupingEnabled && isIndexRequired(groupBy)) {
      console.log(`⚠️  Index composite Firebase requis pour groupBy="${groupBy}"`);
    }

    // Création de la requête de base avec la limite adaptée au regroupement
    let query = db.collection(collections.epreuves).limit(actualLimit);

    // Application des filtres
    if (options.matiere) {
      query = query.where('matiere', '==', options.matiere);
    }

    if (options.niveau) {
      query = query.where('niveau', '==', options.niveau);
    }

    if (options.categorie) {
      query = query.where('categorie', '==', options.categorie);
    }

    if (options.annee) {
      query = query.where('annee', '==', options.annee);
    }

    if (options.schoolName) {
      query = query.where('schoolName', '==', options.schoolName);
    }

    if (options.createdBy) {
      query = query.where('createdBy', '==', options.createdBy);
    }

    if (options.status) {
      query = query.where('status', '==', options.status);
    }

    // Gestion du tri
    let sortField = 'createdAt';
    let sortDirection = 'desc'; // desc = du plus récent au plus ancien par défaut

    if (options.sort) {
      const [field, direction] = options.sort.split('_');

      // Champs de tri valides
      const validSortFields = ['date', 'titre', 'duree', 'niveau'];
      const fieldMapping = {
        date: 'createdAt',
        titre: 'titre',
        duree: 'duree',
        niveau: 'niveau',
      };

      if (validSortFields.includes(field) && (direction === 'asc' || direction === 'desc')) {
        sortField = fieldMapping[field];
        sortDirection = direction;
      }
    }

    // IMPORTANT: Tri composite dynamique pour éviter les duplications lors du regroupement
    // Le module firebase-index.helper gère automatiquement le tri selon le groupBy
    if (isGroupingEnabled) {
      query = applyCompositeSort(query, groupBy, options.status);
    } else {
      query = query.orderBy(sortField, sortDirection);
    }

    // Compter le nombre total de documents disponibles
    let totalAvailable = 0;
    try {
      let countQuery = db.collection(collections.epreuves).limit(limit);

      if (options.matiere) {
        countQuery = countQuery.where('matiere', '==', options.matiere);
      }

      if (options.niveau) {
        countQuery = countQuery.where('niveau', '==', options.niveau);
      }

      if (options.categorie) {
        countQuery = countQuery.where('categorie', '==', options.categorie);
      }

      if (options.annee) {
        countQuery = countQuery.where('annee', '==', options.annee);
      }

      if (options.schoolName) {
        countQuery = countQuery.where('schoolName', '==', options.schoolName);
      }

      if (options.createdBy) {
        countQuery = countQuery.where('createdBy', '==', options.createdBy);
      }

      if (options.status) {
        countQuery = countQuery.where('status', '==', options.status);
      }

      const countSnapshot = await countQuery.get();
      totalAvailable = countSnapshot.size;
    } catch (error) {
      console.warn('Impossible de récupérer le nombre total d\'épreuves:', error);
    }

    // Gestion de la pagination avec curseur
    if (options.cursor && options.cursor > 0) {
      if (!options.lastDocId) {
        console.error('Erreur: lastDocId est obligatoire pour la pagination');
        throw new Error('lastDocId est obligatoire pour la pagination avec cursor > 0');
      }

      try {
        console.log(`Pagination avec lastDocId: ${options.lastDocId}`);
        const lastDocRef = await db.collection(collections.epreuves).doc(options.lastDocId).get();

        if (lastDocRef.exists) {
          console.log(`Document de référence trouvé, application de startAfter`);
          query = query.startAfter(lastDocRef);
        } else {
          console.warn(`Document de référence NON TROUVÉ: ${options.lastDocId}`);
          throw new Error(`Document de référence non trouvé: ${options.lastDocId}`);
        }
      } catch (error) {
        console.error('Erreur lors de la pagination:', error);
        throw error;
      }
    } else {
      console.log('Première page (pas de pagination)');
    }

    // Limiter le nombre de résultats (+1 pour vérifier s'il y a plus de résultats)
    query = query.limit(actualLimit + 1);

    // Exécution de la requête
    const snapshot = await query.get();

    if (snapshot.empty) {
      return {
        success: true,
        items: [],
        pagination: {
          cursor: cursor,
          nextCursor: null,
          limit: limit,
          hasMore: false,
          totalAvailable: 0,
        },
        message: 'Aucune épreuve trouvée',
        lastDoc: null,
      };
    }

    const epreuves = [];
    let lastDoc = null;
    let hasMore = false;

    // Si nous avons plus de résultats que la limite, il y a plus de pages
    if (snapshot.docs.length > actualLimit) {
      hasMore = true;
      snapshot.docs.pop(); // Enlever le document supplémentaire
    }

    // Traitement des résultats
    snapshot.forEach(doc => {
      const data = doc.data();

      // Si recherche textuelle, filtrer côté serveur
      if (options.search && options.search.trim() !== '') {
        const searchTerm = options.search.toLowerCase();
        const searchableFields = [
          data.titre || '',
          data.description || '',
          data.matiere || '',
          data.niveau || '',
          data.categorie || '',
          data.schoolName || '',
        ];
        const searchableText = searchableFields.join(' ').toLowerCase();

        if (searchableText.includes(searchTerm)) {
          epreuves.push({ id: doc.id, ...data });
        }
      } else {
        epreuves.push({ id: doc.id, ...data });
      }

      // Garder une référence au dernier document pour la pagination
      // ATTENTION: En mode regroupement, lastDoc sera défini plus tard dans la section de regroupement
      if (!isGroupingEnabled) {
        lastDoc = {
          id: doc.id,
          data: data,
        };
      }
    });

    // Si recherche textuelle, ajuster hasMore en fonction des résultats filtrés
    if (options.search && options.search.trim() !== '') {
      const searchLimit = isGroupingEnabled ? actualLimit : limit;
      hasMore = epreuves.length > searchLimit;
      if (hasMore) {
        epreuves.pop();
      }
    }

    let itemsArray = [];
    let nextCursor = null;
    let nextPageParams = null; // Pour la pagination circulaire
    const timestamp = Date.now();

    if (isGroupingEnabled) {
      // ========================================
      // REGROUPEMENT DYNAMIQUE AVEC PAGINATION CIRCULAIRE (ROUND-ROBIN)
      // ========================================
      console.log(`\n=== REGROUPEMENT DYNAMIQUE AVEC PAGINATION CIRCULAIRE ===`);
      console.log(`Regrouper par: ${groupBy}`);
      console.log(`Éléments par groupe: ${itemsPerGroup}`);
      console.log(`Nombre de groupes max par page: ${groupsLimit}`);
      console.log(`Cursor actuel: ${cursor}`);
      console.log(`GroupOffset (pagination horizontale): ${groupOffset}`);
      
      // MODE PAGINATION HORIZONTALE : Quand groupOffset > 0 et qu'on filtre sur un groupe spécifique
      // Ex: schoolName=ISSTAG&groupOffset=4 pour récupérer les épreuves 5-8 de ISSTAG
      const isHorizontalPagination = groupOffset > 0 && (
        options.schoolName ||
        options.classe ||
        options.niveau ||
        options.matiere ||
        options.annee
      );
      
      if (isHorizontalPagination) {
        console.log('🔄 MODE PAGINATION HORIZONTALE : Récupération des épreuves suivantes d\'un groupe spécifique');
      }
      
      // Étape 1: Regrouper toutes les épreuves par les champs spécifiés
      const allGroups = groupEpreuves(epreuves, groupFields);
      console.log(`Total de groupes trouvés: ${allGroups.length}`);
      
      // MODE PAGINATION HORIZONTALE : Appliquer l'offset au sein du groupe
      if (isHorizontalPagination && allGroups.length > 0) {
        const targetGroup = allGroups[0]; // Il ne devrait y avoir qu'un seul groupe grâce aux filtres
        console.log(`Groupe cible: ${targetGroup.key}, Total épreuves: ${targetGroup.epreuves.length}`);
        
        // Appliquer l'offset pour récupérer la tranche demandée
        const slicedEpreuves = targetGroup.epreuves.slice(groupOffset, groupOffset + itemsPerGroup);
        const remainingCount = Math.max(0, targetGroup.epreuves.length - (groupOffset + slicedEpreuves.length));
        
        console.log(`Épreuves récupérées: ${slicedEpreuves.length} (offset: ${groupOffset})`);
        console.log(`Épreuves restantes: ${remainingCount}`);
        
        // Formater la réponse pour la pagination horizontale
        const randomPart = Math.random().toString(36).substring(2, 10);
        const groupId = `firebase_${groupFields.join('_')}_${timestamp}_${randomPart}`;
        
        const nextOffsetHorizontal = groupOffset + slicedEpreuves.length;
        
        const groupItem = {
          id: groupId,
          groupBy: groupFields,
          groupKey: targetGroup.key,
          groupFields: targetGroup.fields,
          epreuves: [],
          _meta: {
            currentOffset: groupOffset,
            totalInGroup: targetGroup.epreuves.length,
            remainingAfterThis: remainingCount,
            isHorizontalPagination: true,
            horizontalPagination: {
              hasMore: remainingCount > 0,
              nextCursor: remainingCount > 0 ? nextOffsetHorizontal : null
            }
          }
        };
        
        // Remplir avec les épreuves (compléter avec null si nécessaire)
        for (let i = 0; i < itemsPerGroup; i++) {
          if (i < slicedEpreuves.length) {
            groupItem.epreuves.push(slicedEpreuves[i]);
          } else {
            groupItem.epreuves.push(null);
          }
        }
        
        itemsArray = [groupItem];
        hasMore = remainingCount > 0;
        
        if (hasMore) {
          nextCursor = groupOffset + slicedEpreuves.length;
        }
        
        // Calculer nextPageParams pour pagination horizontale
        if (hasMore) {
          nextPageParams = {
            cursor: nextCursor,
            groupBy: options.groupBy,
            schoolName: options.schoolName,
            classe: options.classe,
            niveau: options.niveau,
            matiere: options.matiere,
            annee: options.annee,
            itemsPerGroup: itemsPerGroup,
            groupsLimit: 1,
            groupOffset: nextCursor,
            isHorizontalPagination: true
          };
        }
        
        console.log(`\n=== 1 groupe retourné (pagination horizontale, hasMore: ${hasMore}) ===`);
        console.log(`NextCursor pour ce groupe: ${nextCursor || 'null (fin)'}`);
        console.log(`NextGroupOffset: ${nextCursor || 'fin'}\n`);
      } else {
      
      // Étape 2: Sélectionner les groupes pour cette page avec pagination circulaire
      // Stratégie: nouveaux groupes d'abord, puis continuation des groupes tronqués
      const { groupsForPage, nextPaginationState, hasMore: hasMoreGroups } = selectGroupsForPage(
        allGroups,
        itemsPerGroup,
        groupsLimit,
        paginationState,
        hasMore  // Passer le hasMore de Firebase pour afficher tous les groupes si c'est la dernière page
      );
      
      // IMPORTANT: Combiner Firebase hasMore ET Groups hasMore
      // Firebase hasMore = Il reste des documents à récupérer
      // hasMoreGroups = Il reste des groupes déjà récupérés mais non affichés
      // hasMore final = Firebase hasMore OU hasMoreGroups
      console.log(`Firebase hasMore (documents): ${hasMore}, Groups hasMore (non affichés): ${hasMoreGroups}`);
      
      const finalHasMore = hasMore || hasMoreGroups; // Continuer si Firebase OU groupes restants
      console.log(`HasMore final: ${finalHasMore}`);
      hasMore = finalHasMore;
      
      // Étape 3: Formater les groupes pour la réponse API
      itemsArray = formatGroupsForResponse(groupsForPage, groupFields, itemsPerGroup, timestamp);
      
      // Étape 4: Calculer le lastDoc et les paramètres de pagination suivante
      const lastDocFromGroups = getLastDocFromGroups(itemsArray);
      
      if (lastDocFromGroups && hasMore) {
        lastDoc = lastDocFromGroups;
        console.log(`\n📍 LastDoc mis à jour: ${lastDoc.id}`);
      }
      
      // Étape 5: Calculer les paramètres pour la page suivante
      if (hasMore) {
        nextPageParams = calculateNextPageParams(
          options,
          nextPaginationState,
          itemsPerGroup,
          lastDoc
        );
        nextCursor = nextPageParams.cursor;
        
        console.log(`\n📦 NextPageParams calculés:`);
        console.log(`   - cursor: ${nextPageParams.cursor}`);
        console.log(`   - lastDocId: ${nextPageParams.lastDocId}`);
        console.log(`   - paginationState: ${nextPageParams.paginationState ? 'présent (encodé)' : 'absent'}`);
        
        // Afficher l'état de pagination suivante pour le débogage
        logPaginationState(nextPaginationState, 'État de pagination suivante');
      }
      
        console.log(`\n=== ${itemsArray.length} groupes retournés (hasMore: ${hasMore}) ===`);
        console.log(`NextCursor: ${nextCursor || 'null (fin)'}\n`);
      }
      
    } else {
      // REGROUPEMENT CLASSIQUE (comme avant)
      const ITEMS_PER_GROUP = limit;
      const matierePart = options.matiere ? options.matiere.substring(0, 8) : 'all';

      // Premier groupe
      const randomPart1 = Math.random().toString(36).substring(2, 10);
      const groupItem1 = {
        id: `firebase_${matierePart}_${timestamp}_${randomPart1}`,
        epreuves: [],
      };

      // Remplir le premier groupe
      for (let i = 0; i < ITEMS_PER_GROUP; i++) {
        if (i < epreuves.length) {
          groupItem1.epreuves.push(epreuves[i]);
        } else {
          groupItem1.epreuves.push(null);
        }
      }

      itemsArray.push(groupItem1);
      console.log(`Création d'un groupe classique de ${ITEMS_PER_GROUP} épreuves avec l'id ${groupItem1.id}`);

      // Si nous avons plus d'épreuves, créer des groupes supplémentaires
      if (epreuves.length > ITEMS_PER_GROUP) {
        const randomPart2 = Math.random().toString(36).substring(2, 10);
        const groupItem2 = {
          id: `firebase_${matierePart}_${timestamp}_${randomPart2}`,
          epreuves: [],
        };

        for (let i = 0; i < ITEMS_PER_GROUP; i++) {
          const index = ITEMS_PER_GROUP + i;
          if (index < epreuves.length) {
            groupItem2.epreuves.push(epreuves[index]);
          } else {
            groupItem2.epreuves.push(null);
          }
        }

        itemsArray.push(groupItem2);
        console.log(`Création d'un deuxième groupe classique de ${ITEMS_PER_GROUP} épreuves avec l'id ${groupItem2.id}`);
      }
      
      // Calculer le prochain curseur pour la pagination classique
      if (hasMore) {
        nextCursor = cursor + epreuves.length;
      }
    }

    console.log(`Résultats: ${epreuves.length} épreuves trouvées`);
    console.log('Pagination:', { cursor, nextCursor, hasMore, totalAvailable });
    
    // Log final avant retour
    console.log('\n📦 nextPageParams juste avant retour:', {
      exists: !!nextPageParams,
      hasPaginationState: !!nextPageParams?.paginationState,
      paginationStateLength: nextPageParams?.paginationState?.length || 0,
      keys: nextPageParams ? Object.keys(nextPageParams) : []
    });
    
    console.log('=== FIN getEpreuvesService ===');

    return {
      success: true,
      items: itemsArray,
      pagination: {
        cursor: cursor,
        nextCursor: nextCursor,
        limit: limit,
        hasMore: hasMore,
        totalAvailable: totalAvailable,
      },
      message: epreuves.length > 0 ? `${epreuves.length} épreuves trouvées` : 'Aucune épreuve trouvée',
      lastDoc: lastDoc,
      nextPageParams: nextPageParams,
      source: 'firebase'
    };
  } catch (error) {
    console.error('Erreur dans getEpreuvesService:', error);
    console.log('=== FIN getEpreuvesService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue',
      items: [],
      pagination: {
        cursor: options.cursor ? parseInt(options.cursor) : 0,
        nextCursor: null,
        limit: parseInt(options.limit) || 18,
        hasMore: false,
        totalAvailable: 0,
      },
      lastDoc: null,
    };
  }
};
