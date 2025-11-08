const { db, collections } = require('../../config/firebase.config');
const googleDriveService = require('../upload/googleDriveUpload.service');

/**
 * Service pour supprimer une épreuve
 * @param {string} epreuveId - ID de l'épreuve à supprimer
 * @param {boolean} deleteDriveFile - Supprimer également le fichier sur Drive
 * @returns {Object} - Résultat de l'opération
 */
exports.deleteEpreuveService = async (epreuveId, deleteDriveFile = false) => {
  try {
    console.log('=== DÉBUT deleteEpreuveService ===');
    console.log(`Suppression de l'épreuve: ${epreuveId}`);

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

    const epreuveData = epreuveDoc.data();

    // Supprimer le fichier sur Drive si demandé et si un fichier existe
    if (deleteDriveFile && epreuveData.fichierDriveId) {
      try {
        await googleDriveService.deleteFile(epreuveData.fichierDriveId);
        console.log(`✅ Fichier Drive supprimé: ${epreuveData.fichierDriveId}`);
      } catch (driveError) {
        console.warn('⚠️  Impossible de supprimer le fichier Drive:', driveError.message);
        // Continuer la suppression même si le fichier Drive ne peut pas être supprimé
      }
    }

    // Supprimer l'épreuve de Firestore
    await epreuveRef.delete();

    console.log(`✅ Épreuve supprimée: ${epreuveId}`);
    console.log('=== FIN deleteEpreuveService ===');

    return {
      success: true,
      message: 'Épreuve supprimée avec succès',
      deletedId: epreuveId,
    };
  } catch (error) {
    console.error('❌ Erreur dans deleteEpreuveService:', error);
    console.log('=== FIN deleteEpreuveService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de la suppression de l\'épreuve',
    };
  }
};

/**
 * Service pour archiver une épreuve (soft delete)
 * @param {string} epreuveId - ID de l'épreuve à archiver
 * @returns {Object} - Résultat de l'opération
 */
exports.archiveEpreuveService = async (epreuveId) => {
  try {
    console.log('=== DÉBUT archiveEpreuveService ===');
    console.log(`Archivage de l'épreuve: ${epreuveId}`);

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

    // Mettre à jour le statut à 'archived'
    const { admin } = require('../../config/firebase.config');
    await epreuveRef.update({
      status: 'archived',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Épreuve archivée: ${epreuveId}`);
    console.log('=== FIN archiveEpreuveService ===');

    return {
      success: true,
      message: 'Épreuve archivée avec succès',
      archivedId: epreuveId,
    };
  } catch (error) {
    console.error('❌ Erreur dans archiveEpreuveService:', error);
    console.log('=== FIN archiveEpreuveService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de l\'archivage de l\'épreuve',
    };
  }
};
