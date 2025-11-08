const { db, collections } = require('../../config/firebase.config');
const { admin } = require('../../config/firebase.config');

/**
 * Service pour mettre à jour une correction
 * @param {string} correctionId - ID de la correction à mettre à jour
 * @param {Object} updateData - Données à mettre à jour
 * @returns {Object} - Résultat de l'opération
 */
exports.updateCorrectionService = async (correctionId, updateData) => {
  try {
    console.log('=== DÉBUT updateCorrectionService ===');
    console.log(`Mise à jour de la correction: ${correctionId}`);

    if (!correctionId) {
      return {
        success: false,
        message: 'ID de la correction non fourni',
      };
    }

    // Vérifier que la correction existe
    const correctionRef = db.collection(collections.corrections).doc(correctionId);
    const correctionDoc = await correctionRef.get();

    if (!correctionDoc.exists) {
      return {
        success: false,
        message: 'Correction non trouvée',
      };
    }

    // Préparer les données de mise à jour
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const dataToUpdate = {
      ...updateData,
      updatedAt: timestamp,
    };

    // Supprimer les champs qui ne doivent pas être modifiés
    delete dataToUpdate.id;
    delete dataToUpdate.createdAt;
    delete dataToUpdate.createdBy;
    delete dataToUpdate.epreuveId; // Ne pas permettre de changer l'épreuve associée

    // Mettre à jour la correction
    await correctionRef.update(dataToUpdate);

    console.log(`✅ Correction mise à jour: ${correctionId}`);
    console.log('=== FIN updateCorrectionService ===');

    // Récupérer la correction mise à jour
    const updatedDoc = await correctionRef.get();
    const updatedCorrection = { id: correctionId, ...updatedDoc.data() };

    return {
      success: true,
      message: 'Correction mise à jour avec succès',
      data: updatedCorrection,
    };
  } catch (error) {
    console.error('❌ Erreur dans updateCorrectionService:', error);
    console.log('=== FIN updateCorrectionService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de la mise à jour de la correction',
    };
  }
};
