const { db, admin } = require('../../config/firebase.config');

/**
 * Service pour ajouter un fichier au tableau fichiers d'une épreuve ou correction
 * @param {string} collection - 'epreuves' ou 'corrections'
 * @param {string} documentId - ID du document
 * @param {Object} fileData - Données du fichier uploadé
 * @returns {Promise<Object>} - Résultat de l'opération
 */
exports.addFileToDocumentService = async (collection, documentId, fileData) => {
  try {
    console.log(`📎 Ajout fichier à ${collection}/${documentId}`);

    // Validation
    if (!collection || !documentId || !fileData) {
      return {
        success: false,
        message: 'Paramètres manquants',
      };
    }

    if (!['epreuves', 'corrections'].includes(collection)) {
      return {
        success: false,
        message: 'Collection invalide',
      };
    }

    // Préparer l'objet fichier
    const fichier = {
      fileId: fileData.fileId,
      fileName: fileData.fileName,
      fileUrl: fileData.fileUrl,
      downloadUrl: fileData.downloadUrl || fileData.fileUrl,
      mimeType: fileData.mimeType,
      size: fileData.size,
      uploadedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Ajouter au tableau
    const docRef = db.collection(collection).doc(documentId);
    await docRef.update({
      fichiers: admin.firestore.FieldValue.arrayUnion(fichier),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Fichier ajouté: ${fileData.fileName}`);
    return {
      success: true,
      message: 'Fichier ajouté avec succès',
      fichier: fichier,
    };
  } catch (error) {
    console.error('❌ Erreur ajout fichier:', error);
    return {
      success: false,
      message: error.message,
    };
  }
};

/**
 * Service pour supprimer un fichier du tableau fichiers
 * @param {string} collection - 'epreuves' ou 'corrections'
 * @param {string} documentId - ID du document
 * @param {string} fileId - ID du fichier à supprimer
 * @returns {Promise<Object>} - Résultat de l'opération
 */
exports.removeFileFromDocumentService = async (collection, documentId, fileId) => {
  try {
    console.log(`🗑️ Suppression fichier ${fileId} de ${collection}/${documentId}`);

    const docRef = db.collection(collection).doc(documentId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return {
        success: false,
        message: 'Document non trouvé',
      };
    }

    const fichiers = doc.data().fichiers || [];
    const fichierToRemove = fichiers.find(f => f.fileId === fileId);

    if (!fichierToRemove) {
      return {
        success: false,
        message: 'Fichier non trouvé',
      };
    }

    // Retirer du tableau
    await docRef.update({
      fichiers: admin.firestore.FieldValue.arrayRemove(fichierToRemove),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Fichier supprimé du tableau`);
    return {
      success: true,
      message: 'Fichier supprimé avec succès',
    };
  } catch (error) {
    console.error('❌ Erreur suppression fichier:', error);
    return {
      success: false,
      message: error.message,
    };
  }
};
