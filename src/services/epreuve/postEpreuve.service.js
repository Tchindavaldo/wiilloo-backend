const { db, collections } = require('../../config/firebase.config');
const { admin } = require('../../config/firebase.config');

/**
 * Service pour créer une nouvelle épreuve
 * @param {Object} epreuveData - Données de l'épreuve
 * @returns {Object} - Résultat de l'opération
 */
exports.createEpreuveService = async (epreuveData) => {
  try {
    console.log('=== DÉBUT createEpreuveService ===');

    // Validation des données obligatoires
    if (!epreuveData.titre || !epreuveData.matiere || !epreuveData.niveau || !epreuveData.createdBy || !epreuveData.schoolName || !epreuveData.annee || !epreuveData.categorie) {
      return {
        success: false,
        message: 'Données obligatoires manquantes: titre, matiere, niveau, createdBy, schoolName, annee, categorie',
      };
    }

    // Préparer les données de l'épreuve
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const newEpreuve = {
      titre: epreuveData.titre,
      description: epreuveData.description || '',
      matiere: epreuveData.matiere,
      niveau: epreuveData.niveau,
      categorie: epreuveData.categorie, // Catégorie de l'épreuve
      duree: parseInt(epreuveData.duree) || 0, // Durée en minutes
      bareme: epreuveData.bareme || '',
      schoolName: epreuveData.schoolName,
      annee: parseInt(epreuveData.annee), // Année scolaire
      downloadCount: 0, // Compteur de téléchargements
      fichiers: epreuveData.fichiers || [], // Tableau de fichiers
      createdBy: epreuveData.createdBy,
      createdAt: timestamp,
      updatedAt: timestamp,
      status: epreuveData.status || 'active',
      corrections: epreuveData.corrections || [], // Tableau des corrections avec ID et qualityLevel
      correctionsCount: parseInt(epreuveData.correctionsCount) || 0, // Nombre de corrections
      hasCorrection: epreuveData.hasCorrection || false, // Indique si l'épreuve a au moins une correction
    };

    // Créer l'épreuve dans Firestore
    const docRef = await db.collection(collections.epreuves).add(newEpreuve);

    console.log(`✅ Épreuve créée avec l'ID: ${docRef.id}`);
    console.log(`📊 Corrections: ${newEpreuve.correctionsCount}, hasCorrection: ${newEpreuve.hasCorrection}`);
    console.log(`CorrectionsCount: ${newEpreuve.correctionsCount}, hasCorrection: ${newEpreuve.hasCorrection}`);
    console.log('=== FIN createEpreuveService ===');

    // Récupérer l'épreuve créée
    const createdDoc = await docRef.get();
    const createdEpreuve = { id: docRef.id, ...createdDoc.data() };

    return {
      success: true,
      message: 'Épreuve créée avec succès',
      data: createdEpreuve,
      epreuveId: docRef.id,
    };
  } catch (error) {
    console.error('❌ Erreur dans createEpreuveService:', error);
    console.log('=== FIN createEpreuveService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de la création de l\'épreuve',
    };
  }
};
