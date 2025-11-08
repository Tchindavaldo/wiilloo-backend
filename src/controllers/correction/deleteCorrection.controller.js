const { deleteCorrectionService } = require('../../services/correction/deleteCorrection.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour supprimer une correction
 */
module.exports = async (req, res) => {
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
