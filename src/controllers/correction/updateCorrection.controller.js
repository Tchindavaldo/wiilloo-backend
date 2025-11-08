const { updateCorrectionService } = require('../../services/correction/updateCorrection.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour mettre à jour une correction
 */
module.exports = async (req, res) => {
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
