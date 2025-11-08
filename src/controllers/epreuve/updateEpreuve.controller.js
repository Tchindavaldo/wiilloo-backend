const { updateEpreuveService } = require('../../services/epreuve/updateEpreuve.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour mettre à jour une épreuve
 */
module.exports = async (req, res) => {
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
