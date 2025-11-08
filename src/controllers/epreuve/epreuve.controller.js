const { getEpreuveByIdService, getEpreuvesService } = require('../../services/epreuve/getEpreuve.service');
const { createEpreuveService } = require('../../services/epreuve/postEpreuve.service');
const { updateEpreuveService } = require('../../services/epreuve/updateEpreuve.service');
const { deleteEpreuveService, archiveEpreuveService } = require('../../services/epreuve/deleteEpreuve.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour récupérer toutes les épreuves avec pagination
 */
exports.getEpreuves = async (req, res) => {
  console.log('📚 GET /api/epreuves - Récupération des épreuves');

  try {
    const { limit, cursor, sort, matiere, niveau, search, createdBy, status, lastDocId, lastDocData } = req.query;

    const options = {
      limit: parseInt(limit) || 18,
      cursor: cursor ? parseInt(cursor) : 0,
      sort: sort || 'date_desc',
      matiere: matiere || '',
      niveau: niveau || '',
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

    const result = await getEpreuvesService(options);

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
        matiere: options.matiere,
        niveau: options.niveau,
        search: options.search,
        createdBy: options.createdBy,
        status: options.status,
      } : null,
      source: 'firebase',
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

/**
 * Contrôleur pour récupérer une épreuve par son ID
 */
exports.getEpreuveById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de l\'épreuve non fourni',
      });
    }

    const result = await getEpreuveByIdService(id);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans getEpreuveById:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération de l\'épreuve',
    });
  }
};

/**
 * Contrôleur pour créer une nouvelle épreuve
 */
exports.createEpreuve = async (req, res) => {
  try {
    const epreuveData = req.body;

    if (!epreuveData.titre || !epreuveData.matiere || !epreuveData.niveau || !epreuveData.createdBy) {
      return res.status(400).json({
        success: false,
        message: 'Données obligatoires manquantes: titre, matiere, niveau, createdBy',
      });
    }

    const result = await createEpreuveService(epreuveData);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Émettre une notification via Socket.IO
    socket.emitToAll('epreuve_created', {
      epreuve: result.data,
      message: 'Nouvelle épreuve créée',
    });

    return res.status(201).json(result);
  } catch (error) {
    console.error('❌ Erreur dans createEpreuve:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de l\'épreuve',
    });
  }
};

/**
 * Contrôleur pour mettre à jour une épreuve
 */
exports.updateEpreuve = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de l\'épreuve non fourni',
      });
    }

    const result = await updateEpreuveService(id, updateData);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Émettre une notification via Socket.IO
    socket.emitToEpreuve(id, 'epreuve_updated', {
      epreuve: result.data,
      message: 'Épreuve mise à jour',
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans updateEpreuve:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour de l\'épreuve',
    });
  }
};

/**
 * Contrôleur pour supprimer une épreuve
 */
exports.deleteEpreuve = async (req, res) => {
  try {
    const { id } = req.params;
    const { deleteDriveFile } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de l\'épreuve non fourni',
      });
    }

    const result = await deleteEpreuveService(id, deleteDriveFile === 'true');

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Émettre une notification via Socket.IO
    socket.emitToAll('epreuve_deleted', {
      epreuveId: id,
      message: 'Épreuve supprimée',
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans deleteEpreuve:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression de l\'épreuve',
    });
  }
};

/**
 * Contrôleur pour archiver une épreuve
 */
exports.archiveEpreuve = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de l\'épreuve non fourni',
      });
    }

    const result = await archiveEpreuveService(id);

    if (!result.success) {
      return res.status(400).json(result);
    }

    socket.emitToAll('epreuve_archived', {
      epreuveId: id,
      message: 'Épreuve archivée',
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans archiveEpreuve:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'archivage de l\'épreuve',
    });
  }
};
