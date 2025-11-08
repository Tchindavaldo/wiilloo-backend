const { db, collections } = require('../../config/firebase.config');
const googleDriveService = require('../upload/googleDriveUpload.service');

/**
 * Service pour supprimer une correction
 * @param {string} correctionId - ID de la correction à supprimer
 * @param {boolean} deleteDriveFile - Supprimer également le fichier sur Drive
 * @returns {Object} - Résultat de l'opération
 */
exports.deleteCorrectionService = async (correctionId, deleteDriveFile = false) => {
  try {
    console.log('=== DÉBUT deleteCorrectionService ===');
    console.log(`Suppression de la correction: ${correctionId}`);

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

    const correctionData = correctionDoc.data();

    // Supprimer le fichier sur Drive si demandé
    if (deleteDriveFile && correctionData.fichierDriveId) {
      try {
        await googleDriveService.deleteFile(correctionData.fichierDriveId);
        console.log(`✅ Fichier Drive supprimé: ${correctionData.fichierDriveId}`);
      } catch (driveError) {
        console.warn('⚠️  Impossible de supprimer le fichier Drive:', driveError.message);
      }
    }

    // Supprimer la correction de Firestore
    await correctionRef.delete();

    console.log(`✅ Correction supprimée: ${correctionId}`);
    console.log('=== FIN deleteCorrectionService ===');

    return {
      success: true,
      message: 'Correction supprimée avec succès',
      deletedId: correctionId,
    };
  } catch (error) {
    console.error('❌ Erreur dans deleteCorrectionService:', error);
    console.log('=== FIN deleteCorrectionService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de la suppression de la correction',
    };
  }
};

/**
 * Service pour archiver une correction (soft delete)
 * @param {string} correctionId - ID de la correction à archiver
 * @returns {Object} - Résultat de l'opération
 */
exports.archiveCorrectionService = async (correctionId) => {
  try {
    console.log('=== DÉBUT archiveCorrectionService ===');
    console.log(`Archivage de la correction: ${correctionId}`);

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

    // Mettre à jour le statut à 'archived'
    const { admin } = require('../../config/firebase.config');
    await correctionRef.update({
      status: 'archived',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Correction archivée: ${correctionId}`);
    console.log('=== FIN archiveCorrectionService ===');

    return {
      success: true,
      message: 'Correction archivée avec succès',
      archivedId: correctionId,
    };
  } catch (error) {
    console.error('❌ Erreur dans archiveCorrectionService:', error);
    console.log('=== FIN archiveCorrectionService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de l\'archivage de la correction',
    };
  }
};
