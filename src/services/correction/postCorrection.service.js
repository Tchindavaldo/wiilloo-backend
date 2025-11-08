const { db, collections } = require('../../config/firebase.config');
const { admin } = require('../../config/firebase.config');
const { incrementCorrectionsCountService } = require('../epreuve/updateEpreuve.service');
const { createOrGetCorrecteurService, incrementCorrecteurCountService } = require('../correcteur/correcteur.service');

/**
 * Service pour créer une nouvelle correction
 * @param {Object} correctionData - Données de la correction
 * @returns {Object} - Résultat de l'opération
 */
exports.createCorrectionService = async (correctionData) => {
  try {
    console.log('=== DÉBUT createCorrectionService ===');

    // Validation des données obligatoires
    if (!correctionData.titre || !correctionData.epreuveId || !correctionData.createdBy || !correctionData.annee) {
      return {
        success: false,
        message: 'Données obligatoires manquantes: titre, epreuveId, createdBy, annee',
      };
    }

    // Validation des données du correcteur
    if (!correctionData.correcteur || !correctionData.correcteur.nom || !correctionData.correcteur.prenom || !correctionData.correcteur.email) {
      return {
        success: false,
        message: 'Données du correcteur manquantes: nom, prenom, email',
      };
    }

    // Vérifier que l'épreuve existe
    const epreuveRef = db.collection(collections.epreuves).doc(correctionData.epreuveId);
    const epreuveDoc = await epreuveRef.get();

    if (!epreuveDoc.exists) {
      return {
        success: false,
        message: 'L\'épreuve associée n\'existe pas',
      };
    }

    // Créer ou récupérer le correcteur
    const correcteurResult = await createOrGetCorrecteurService(correctionData.correcteur);
    if (!correcteurResult.success) {
      return {
        success: false,
        message: 'Erreur lors de la création du correcteur: ' + correcteurResult.message,
      };
    }

    // Préparer les données de la correction
    const timestamp = admin.firestore.FieldValue.serverTimestamp();
    const newCorrection = {
      epreuveId: correctionData.epreuveId,
      titre: correctionData.titre,
      commentaire: correctionData.commentaire || '',
      qualityLevel: correctionData.qualityLevel || 'standard', // standard, premium, expert
      correcteurId: correcteurResult.correcteurId,
      annee: parseInt(correctionData.annee), // Année scolaire
      downloadCount: 0, // Compteur de téléchargements
      fichiers: correctionData.fichiers || [], // Tableau de fichiers
      createdBy: correctionData.createdBy,
      createdAt: timestamp,
      updatedAt: timestamp,
      status: correctionData.status || 'active',
    };

    // Créer la correction dans Firestore
    const docRef = await db.collection(collections.corrections).add(newCorrection);

    console.log(`✅ Correction créée avec l'ID: ${docRef.id}`);

    // Ajouter la correction au tableau corrections de l'épreuve
    await incrementCorrectionsCountService(
      correctionData.epreuveId,
      docRef.id,
      newCorrection.qualityLevel
    );

    // Incrémenter le compteur de corrections du correcteur
    await incrementCorrecteurCountService(correcteurResult.correcteurId);

    console.log('=== FIN createCorrectionService ===');

    // Récupérer la correction créée
    const createdDoc = await docRef.get();
    const createdCorrection = { id: docRef.id, ...createdDoc.data() };

    return {
      success: true,
      message: 'Correction créée avec succès',
      data: createdCorrection,
      correctionId: docRef.id,
    };
  } catch (error) {
    console.error('❌ Erreur dans createCorrectionService:', error);
    console.log('=== FIN createCorrectionService (avec erreur) ===');
    return {
      success: false,
      message: error.message || 'Une erreur est survenue lors de la création de la correction',
    };
  }
};
