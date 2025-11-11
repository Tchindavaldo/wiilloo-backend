const { getEpreuvesService } = require('../../services/epreuve/getEpreuve.service');

/**
 * Contrôleur pour récupérer toutes les épreuves avec pagination
 */
module.exports = async (req, res) => {
  console.log('📚 GET /api/epreuves - Récupération des épreuves');

  try {
    const { 
      limit, cursor, sort, matiere, niveau, categorie, annee, schoolName, search, createdBy, status, lastDocId, lastDocData,
      // Nouveaux paramètres de regroupement
      groupBy, itemsPerGroup, groupsLimit,
      // Paramètre de pagination circulaire
      paginationState,
      // Paramètre de pagination horizontale (au sein d'un groupe)
      groupOffset
    } = req.query;

    const options = {
      limit: parseInt(limit) || 18,
      cursor: cursor ? parseInt(cursor) : 0,
      sort: sort || 'date_desc',
      matiere: matiere || '',
      niveau: niveau || '',
      categorie: categorie || '',
      annee: annee ? parseInt(annee) : null,
      schoolName: schoolName || '',
      search: search || '',
      createdBy: createdBy || '',
      status: status || 'active',
      // Paramètres de regroupement
      groupBy: groupBy || '',
      itemsPerGroup: itemsPerGroup ? parseInt(itemsPerGroup) : 4,
      groupsLimit: groupsLimit ? parseInt(groupsLimit) : 18,
      // Paramètre de pagination circulaire (encodé en base64)
      paginationState: paginationState || '',
      // Paramètre de pagination horizontale (offset au sein d'un groupe)
      groupOffset: groupOffset ? parseInt(groupOffset) : 0,
    };

    if (lastDocId) {
      options.lastDocId = lastDocId;
      if (lastDocData) {
        try {
          options.lastDocData = typeof lastDocData === 'string' ? JSON.parse(lastDocData) : lastDocData;
        } catch (parseError) {
          console.error('Erreur lors du parsing de lastDocData:', parseError);
        }
      }
    }

    const result = await getEpreuvesService(options);

    // Même en cas d'erreur (ex: index manquant), renvoyer un succès avec tableau vide
    const response = {
      success: true,
      items: result.items || [],
      pagination: result.pagination || {
        cursor: options.cursor,
        nextCursor: null,
        limit: options.limit,
        hasMore: false,
        totalAvailable: 0,
      },
      lastDoc: result.lastDoc ? {
        id: result.lastDoc.id,
        lastDocId: result.lastDoc.id,
        lastDocData: JSON.stringify(result.lastDoc.data),
      } : null,
      nextPageParams: result.nextPageParams || null,
      source: result.source || 'firebase',
      message: result.success ? result.message : 'Aucune épreuve disponible',
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error('❌ Erreur dans getEpreuves:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des épreuves',
      items: [],
      pagination: {
        cursor: req.query.cursor ? parseInt(req.query.cursor) : 0,
        nextCursor: null,
        limit: parseInt(req.query.limit) || 18,
        hasMore: false,
        totalAvailable: 0,
      },
      lastDoc: null,
      source: 'firebase',
    });
  }
};
