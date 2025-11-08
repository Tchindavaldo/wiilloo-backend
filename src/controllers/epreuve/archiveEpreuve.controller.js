const { archiveEpreuveService } = require('../../services/epreuve/deleteEpreuve.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour archiver une épreuve
 */
module.exports = async (req, res) => {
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
