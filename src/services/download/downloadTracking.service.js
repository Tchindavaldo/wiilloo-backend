const { db, admin } = require('../../config/firebase.config');

/**
 * Service pour incrémenter le compteur de téléchargements d'une épreuve ou correction
 * @param {string} collection - 'epreuves' ou 'corrections'
 * @param {string} documentId - ID du document
 * @returns {Promise<Object>} - Résultat de l'opération
 */
exports.incrementDownloadCountService = async (collection, documentId) => {
  try {
    console.log(`📊 Incrémentation téléchargement ${collection}/${documentId}`);

    // Validation
    if (!collection || !documentId) {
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

    // Incrémenter le compteur
    const docRef = db.collection(collection).doc(documentId);
    await docRef.update({
      downloadCount: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`✅ Compteur téléchargement incrémenté`);
    return {
      success: true,
      message: 'Compteur incrémenté avec succès',
    };
  } catch (error) {
    console.error('❌ Erreur incrémentation téléchargement:', error);
    return {
      success: false,
      message: error.message,
    };
  }
};

/**
 * Service pour trouver le document qui contient un fichier spécifique
 * @param {string} fileId - ID du fichier à rechercher
 * @returns {Promise<Object>} - Document trouvé avec collection et ID
 */
exports.findDocumentByFileIdService = async (fileId) => {
  try {
    console.log(`🔍 Recherche document contenant le fichier: ${fileId}`);

    // Chercher dans les épreuves
    const epreuvesQuery = await db
      .collection('epreuves')
      .where('fichiers', 'array-contains-any', [{ fileId: fileId }])
      .limit(1)
      .get();

    if (!epreuvesQuery.empty) {
      const doc = epreuvesQuery.docs[0];
      // Vérifier que le fileId est bien dans le tableau
      const fichiers = doc.data().fichiers || [];
      const fichierFound = fichiers.find(f => f.fileId === fileId);
      
      if (fichierFound) {
        return {
          success: true,
          collection: 'epreuves',
          documentId: doc.id,
          document: doc.data(),
        };
      }
    }

    // Chercher dans les corrections
    const correctionsQuery = await db
      .collection('corrections')
      .where('fichiers', 'array-contains-any', [{ fileId: fileId }])
      .limit(1)
      .get();

    if (!correctionsQuery.empty) {
      const doc = correctionsQuery.docs[0];
      // Vérifier que le fileId est bien dans le tableau
      const fichiers = doc.data().fichiers || [];
      const fichierFound = fichiers.find(f => f.fileId === fileId);
      
      if (fichierFound) {
        return {
          success: true,
          collection: 'corrections',
          documentId: doc.id,
          document: doc.data(),
        };
      }
    }

    return {
      success: false,
      message: 'Document non trouvé pour ce fichier',
    };
  } catch (error) {
    console.error('❌ Erreur recherche document:', error);
    return {
      success: false,
      message: error.message,
    };
  }
};
