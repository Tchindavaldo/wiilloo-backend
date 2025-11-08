const { createCorrectionService } = require('../../services/correction/postCorrection.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour créer une nouvelle correction
 */
module.exports = async (req, res) => {
  try {
    const correctionData = req.body;

    if (!correctionData.titre || !correctionData.epreuveId || !correctionData.createdBy || !correctionData.annee) {
      return res.status(400).json({
        success: false,
        message: 'Données obligatoires manquantes: titre, epreuveId, createdBy, annee',
      });
    }

    if (!correctionData.correcteur || !correctionData.correcteur.nom || !correctionData.correcteur.prenom || !correctionData.correcteur.email) {
      return res.status(400).json({
        success: false,
        message: 'Données du correcteur manquantes: correcteur.nom, correcteur.prenom, correcteur.email',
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
