const { deleteEpreuveService } = require('../../services/epreuve/deleteEpreuve.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour supprimer une épreuve
 */
module.exports = async (req, res) => {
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
