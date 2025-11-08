const { archiveCorrectionService } = require('../../services/correction/deleteCorrection.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour archiver une correction
 */
module.exports = async (req, res) => {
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
