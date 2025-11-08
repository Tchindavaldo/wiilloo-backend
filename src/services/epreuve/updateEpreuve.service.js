const { db, collections } = require('../../config/firebase.config');
const { admin } = require('../../config/firebase.config');

/**
 * Service pour mettre à jour une épreuve
 * @param {string} epreuveId - ID de l'épreuve à mettre à jour
 * @param {Object} updateData - Données à mettre à jour
 * @returns {Object} - Résultat de l'opération
 */
exports.updateEpreuveService = async (epreuveId, updateData) => {
  try {
    console.log('=== DÉBUT updateEpreuveService ===');
    console.log(`Mise à jour de l'épreuve: ${epreuveId}`);

    if (!epreuveId) {
      return {
        success: false,
        message: 'ID de l\'épreuve non fourni',
      };
    }

    // Vérifier que l'épreuve existe
    const epreuveRef = db.collection(collections.epreuves).doc(epreuveId);
    const epreuveDoc = await epreuveRef.get();

    if (!epreuveDoc.exists) {
      return {
        success: false,
        message: 'Épreuve non trouvée',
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

    // Mettre à jour les métadonnées si présentes
    if (updateData.lastModifiedBy) {
      dataToUpdate['metadata.lastModifiedBy'] = updateData.lastModifiedBy;
      delete dataToUpdate.lastModifiedBy;
    }

    // Mettre à jour l'épreuve
    await epreuveRef.update(dataToUpdate);

    console.log(`✅ Épreuve mise à jour: ${epreuveId}`);
    console.log('=== FIN updateEpreuveService ===');

    // Récupérer l'épreuve mise à jour
    const updatedDoc = await epreuveRef.get();
    const updatedEpreuve = { id: epreuveId, ...updatedDoc.data() };

    return {
      success: true,
      message: 'Épreuve mise à jour avec succès',
      data: updatedEpreuve,
    };
  } catch (error) {
    console.error('❌ Erreur dans updateEpreuveService:', error);
    console.log('=== FIN updateEpreuveService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de la mise à jour de l\'épreuve',
    };
  }
};

/**
 * Service pour ajouter une correction au tableau corrections d'une épreuve
 * @param {string} epreuveId - ID de l'épreuve
 * @param {string} correctionId - ID de la correction
 * @param {string} qualityLevel - Niveau de qualité
 * @returns {Promise<Object>} - Résultat de l'opération
 */
exports.incrementCorrectionsCountService = async (epreuveId, correctionId, qualityLevel) => {
  try {
    console.log(`🔢 Ajout correction ${correctionId} à l'épreuve ${epreuveId}`);

    const epreuveRef = db.collection(collections.epreuves).doc(epreuveId);
    
    // Ajouter la correction au tableau
    await epreuveRef.update({
      corrections: admin.firestore.FieldValue.arrayUnion({
        correctionId: correctionId,
        qualityLevel: qualityLevel
      }),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Correction ajoutée au tableau`);
    return { success: true };
  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout:', error.message);
    return { success: false, message: error.message };
  }
};
