const { getCorrectionByIdService, getCorrectionsService } = require('../../services/correction/getCorrection.service');
const { createCorrectionService } = require('../../services/correction/postCorrection.service');
const { updateCorrectionService } = require('../../services/correction/updateCorrection.service');
const { deleteCorrectionService, archiveCorrectionService } = require('../../services/correction/deleteCorrection.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour récupérer toutes les corrections avec pagination
 */
exports.getCorrections = async (req, res) => {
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

/**
 * Contrôleur pour récupérer une correction par son ID
 */
exports.getCorrectionById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de la correction non fourni',
      });
    }

    const result = await getCorrectionByIdService(id);

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans getCorrectionById:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération de la correction',
    });
  }
};

/**
 * Contrôleur pour créer une nouvelle correction
 */
exports.createCorrection = async (req, res) => {
  try {
    const correctionData = req.body;

    if (!correctionData.titre || !correctionData.epreuveId || !correctionData.createdBy) {
      return res.status(400).json({
        success: false,
        message: 'Données obligatoires manquantes: titre, epreuveId, createdBy',
      });
    }

    const result = await createCorrectionService(correctionData);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Émettre une notification via Socket.IO
    socket.emitToEpreuve(correctionData.epreuveId, 'correction_created', {
      correction: result.data,
      message: 'Nouvelle correction créée',
    });

    socket.emitToAll('correction_created', {
      correction: result.data,
      message: 'Nouvelle correction créée',
    });

    return res.status(201).json(result);
  } catch (error) {
    console.error('❌ Erreur dans createCorrection:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de la correction',
    });
  }
};

/**
 * Contrôleur pour mettre à jour une correction
 */
exports.updateCorrection = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de la correction non fourni',
      });
    }

    const result = await updateCorrectionService(id, updateData);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Émettre une notification via Socket.IO
    socket.emitToAll('correction_updated', {
      correction: result.data,
      message: 'Correction mise à jour',
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans updateCorrection:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour de la correction',
    });
  }
};

/**
 * Contrôleur pour supprimer une correction
 */
exports.deleteCorrection = async (req, res) => {
  try {
    const { id } = req.params;
    const { deleteDriveFile } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de la correction non fourni',
      });
    }

    const result = await deleteCorrectionService(id, deleteDriveFile === 'true');

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Émettre une notification via Socket.IO
    socket.emitToAll('correction_deleted', {
      correctionId: id,
      message: 'Correction supprimée',
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans deleteCorrection:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression de la correction',
    });
  }
};

/**
 * Contrôleur pour archiver une correction
 */
exports.archiveCorrection = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'ID de la correction non fourni',
      });
    }

    const result = await archiveCorrectionService(id);

    if (!result.success) {
      return res.status(400).json(result);
    }

    socket.emitToAll('correction_archived', {
      correctionId: id,
      message: 'Correction archivée',
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('❌ Erreur dans archiveCorrection:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'archivage de la correction',
    });
  }
};
