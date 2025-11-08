const { db, admin } = require('../../config/firebase.config');

/**
 * Service pour créer ou récupérer un correcteur
 * @param {Object} correcteurData - Données du correcteur
 * @returns {Promise<Object>} - Résultat avec ID du correcteur
 */
exports.createOrGetCorrecteurService = async (correcteurData) => {
  try {
    console.log('=== DÉBUT createOrGetCorrecteurService ===');

    // Validation des données obligatoires
    if (!correcteurData.nom || !correcteurData.prenom || !correcteurData.email) {
      return {
        success: false,
        message: 'Données obligatoires manquantes: nom, prenom, email',
      };
    }

    // Vérifier si le correcteur existe déjà (par email)
    const existingCorrecteur = await db
      .collection('correcteurs')
      .where('email', '==', correcteurData.email)
      .limit(1)
      .get();

    if (!existingCorrecteur.empty) {
      const correcteur = existingCorrecteur.docs[0];
      console.log(`✅ Correcteur existant trouvé: ${correcteur.id}`);
      return {
        success: true,
        data: { id: correcteur.id, ...correcteur.data() },
        correcteurId: correcteur.id,
        isNew: false,
      };
    }

    // Créer un nouveau correcteur
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const newCorrecteur = {
      nom: correcteurData.nom,
      prenom: correcteurData.prenom,
      email: correcteurData.email,
      telephone: correcteurData.telephone || null,
      specialite: correcteurData.specialite || null,
      niveau: correcteurData.niveau || null,
      etablissement: correcteurData.etablissement || null,
      createdAt: timestamp,
      updatedAt: timestamp,
      status: 'active',
      metadata: {
        totalCorrections: 0,
      },
    };

    const docRef = await db.collection('correcteurs').add(newCorrecteur);

    console.log(`✅ Nouveau correcteur créé: ${docRef.id}`);
    console.log('=== FIN createOrGetCorrecteurService ===');

    const createdDoc = await docRef.get();
    return {
      success: true,
      data: { id: docRef.id, ...createdDoc.data() },
      correcteurId: docRef.id,
      isNew: true,
    };
  } catch (error) {
    console.error('❌ Erreur dans createOrGetCorrecteurService:', error);
    console.log('=== FIN createOrGetCorrecteurService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue',
    };
  }
};

/**
 * Incrémenter le compteur de corrections d'un correcteur
 * @param {string} correcteurId - ID du correcteur
 * @returns {Promise<Object>} - Résultat de l'opération
 */
exports.incrementCorrecteurCountService = async (correcteurId) => {
  try {
    const correcteurRef = db.collection('correcteurs').doc(correcteurId);
    await correcteurRef.update({
      'metadata.totalCorrections': admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error('❌ Erreur increment correcteur:', error);
    return { success: false, message: error.message };
  }
};
