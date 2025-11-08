const { db, collections } = require('../../config/firebase.config');

/**
 * Service pour récupérer une correction par son ID
 * @param {string} correctionId - ID de la correction à récupérer
 * @returns {Object} - Résultat de l'opération avec statut et données
 */
exports.getCorrectionByIdService = async (correctionId) => {
  try {
    if (!correctionId) {
      return { success: false, message: 'ID de la correction non fourni' };
    }

    const correctionDoc = await db.collection(collections.corrections).doc(correctionId).get();

    if (!correctionDoc.exists) {
      return { success: false, message: 'Correction non trouvée', found: false };
    }

    const correctionData = { id: correctionDoc.id, ...correctionDoc.data() };

    return { success: true, data: correctionData, found: true };
  } catch (error) {
    console.error('Erreur dans getCorrectionByIdService:', error);
    return { success: false, message: error.message || 'Une erreur est survenue' };
  }
};

/**
 * Service pour récupérer toutes les corrections avec pagination cursor-based
 * @param {Object} options - Options de pagination et filtrage
 * @returns {Object} - Résultat avec items groupés par 18 et pagination
 */
exports.getCorrectionsService = async (options = {}) => {
  try {
    console.log('=== DÉBUT getCorrectionsService ===');
    console.log('Paramètres reçus:', {
      limit: options.limit,
      cursor: options.cursor,
      sort: options.sort,
      epreuveId: options.epreuveId,
      search: options.search,
      createdBy: options.createdBy,
      status: options.status,
      lastDocId: options.lastDocId,
    });

    // Paramètres de pagination
    const limit = parseInt(options.limit) || 18;
    const cursor = options.cursor ? parseInt(options.cursor) : 0;

    // Création de la requête de base
    let query = db.collection(collections.corrections).limit(limit);

    // Application des filtres
    if (options.epreuveId) {
      query = query.where('epreuveId', '==', options.epreuveId);
    }

    if (options.createdBy) {
      query = query.where('createdBy', '==', options.createdBy);
    }

    if (options.status) {
      query = query.where('status', '==', options.status);
    }

    // Gestion du tri
    let sortField = 'createdAt';
    let sortDirection = 'desc';

    if (options.sort) {
      const [field, direction] = options.sort.split('_');
      const validSortFields = ['date', 'titre'];
      const fieldMapping = {
        date: 'createdAt',
        titre: 'titre',
      };

      if (validSortFields.includes(field) && (direction === 'asc' || direction === 'desc')) {
        sortField = fieldMapping[field];
        sortDirection = direction;
      }
    }

    query = query.orderBy(sortField, sortDirection);

    // Compter le nombre total
    let totalAvailable = 0;
    try {
      let countQuery = db.collection(collections.corrections).limit(limit);

      if (options.epreuveId) {
        countQuery = countQuery.where('epreuveId', '==', options.epreuveId);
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
      console.warn('Impossible de récupérer le nombre total de corrections:', error);
    }

    // Gestion de la pagination
    if (options.cursor && options.cursor > 0) {
      if (!options.lastDocId) {
        throw new Error('lastDocId est obligatoire pour la pagination avec cursor > 0');
      }

      try {
        console.log(`Pagination avec lastDocId: ${options.lastDocId}`);
        const lastDocRef = await db.collection(collections.corrections).doc(options.lastDocId).get();

        if (lastDocRef.exists) {
          query = query.startAfter(lastDocRef);
        } else {
          throw new Error(`Document de référence non trouvé: ${options.lastDocId}`);
        }
      } catch (error) {
        console.error('Erreur lors de la pagination:', error);
        throw error;
      }
    }

    query = query.limit(limit + 1);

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
        message: 'Aucune correction trouvée',
        lastDoc: null,
      };
    }

    const corrections = [];
    let lastDoc = null;
    let hasMore = false;

    if (snapshot.docs.length > limit) {
      hasMore = true;
      snapshot.docs.pop();
    }

    snapshot.forEach(doc => {
      const data = doc.data();

      if (options.search && options.search.trim() !== '') {
        const searchTerm = options.search.toLowerCase();
        const searchableFields = [
          data.titre || '',
          data.commentaire || '',
        ];
        const searchableText = searchableFields.join(' ').toLowerCase();

        if (searchableText.includes(searchTerm)) {
          corrections.push({ id: doc.id, ...data });
        }
      } else {
        corrections.push({ id: doc.id, ...data });
      }

      lastDoc = {
        id: doc.id,
        data: data,
      };
    });

    if (options.search && options.search.trim() !== '') {
      hasMore = corrections.length > limit;
      if (hasMore) {
        corrections.pop();
      }
    }

    const nextCursor = hasMore ? cursor + corrections.length : null;

    // Groupement par 18
    const ITEMS_PER_GROUP = 18;
    const itemsArray = [];
    const timestamp = Date.now();
    const epreuvePart = options.epreuveId ? options.epreuveId.substring(0, 8) : 'all';

    const randomPart1 = Math.random().toString(36).substring(2, 10);
    const groupItem1 = {
      id: `firebase_${epreuvePart}_${timestamp}_${randomPart1}`,
      corrections: [],
    };

    for (let i = 0; i < ITEMS_PER_GROUP; i++) {
      if (i < corrections.length) {
        groupItem1.corrections.push(corrections[i]);
      } else {
        groupItem1.corrections.push(null);
      }
    }

    itemsArray.push(groupItem1);

    if (corrections.length > ITEMS_PER_GROUP) {
      const randomPart2 = Math.random().toString(36).substring(2, 10);
      const groupItem2 = {
        id: `firebase_${epreuvePart}_${timestamp}_${randomPart2}`,
        corrections: [],
      };

      for (let i = 0; i < ITEMS_PER_GROUP; i++) {
        const index = ITEMS_PER_GROUP + i;
        if (index < corrections.length) {
          groupItem2.corrections.push(corrections[index]);
        } else {
          groupItem2.corrections.push(null);
        }
      }

      itemsArray.push(groupItem2);
    }

    console.log(`Résultats: ${corrections.length} corrections trouvées`);
    console.log('=== FIN getCorrectionsService ===');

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
      message: corrections.length > 0 ? `${corrections.length} corrections trouvées` : 'Aucune correction trouvée',
      lastDoc: lastDoc,
    };
  } catch (error) {
    console.error('Erreur dans getCorrectionsService:', error);
    console.log('=== FIN getCorrectionsService (avec erreur) ===');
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
