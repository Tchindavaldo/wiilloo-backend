const { getCorrectionsService } = require('../../services/correction/getCorrection.service');

/**
 * Contrôleur pour récupérer toutes les corrections avec pagination
 */
module.exports = async (req, res) => {
  console.log('📝 GET /api/corrections - Récupération des corrections');

  try {
    const { limit, cursor, sort, epreuveId, search, createdBy, status, lastDocId, lastDocData } = req.query;

    const options = {
      limit: parseInt(limit) || 18,
      cursor: cursor ? parseInt(cursor) : 0,
      sort: sort || 'date_desc',
      epreuveId: epreuveId || '',
      search: search || '',
      createdBy: createdBy || '',
      status: status || 'active',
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

    const result = await getCorrectionsService(options);

    if (!result.success) {
      return res.status(400).json(result);
    }

    const response = {
      success: true,
      items: result.items,
      pagination: result.pagination,
      lastDoc: result.lastDoc ? {
        id: result.lastDoc.id,
        lastDocId: result.lastDoc.id,
        lastDocData: JSON.stringify(result.lastDoc.data),
      } : null,
      nextPageParams: result.lastDoc && result.pagination.hasMore ? {
        cursor: result.pagination.nextCursor,
        lastDocId: result.lastDoc.id,
        limit: result.pagination.limit,
        sort: options.sort,
        epreuveId: options.epreuveId,
        search: options.search,
        createdBy: options.createdBy,
        status: options.status,
      } : null,
      source: 'firebase',
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error('❌ Erreur dans getCorrections:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des corrections',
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
