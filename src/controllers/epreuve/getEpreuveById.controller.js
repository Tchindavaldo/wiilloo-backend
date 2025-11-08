const { getEpreuveByIdService } = require('../../services/epreuve/getEpreuve.service');

/**
 * Contrôleur pour récupérer une épreuve par son ID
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
