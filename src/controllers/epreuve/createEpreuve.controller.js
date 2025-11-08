const { createEpreuveService } = require('../../services/epreuve/postEpreuve.service');
const { createCorrectionService } = require('../../services/correction/postCorrection.service');
const { uploadFileFromMulter } = require('../upload/uploadFile.controller');
const socket = require('../../../socket');

/**
 * Contrôleur pour créer une nouvelle épreuve avec support d'upload et création de correction
 */
module.exports = async (req, res) => {
  try {
    const epreuveData = req.body;
    const files = req.files;

    // Validation des champs obligatoires
    if (!epreuveData.titre || !epreuveData.matiere || !epreuveData.niveau || !epreuveData.createdBy || !epreuveData.schoolName || !epreuveData.annee || !epreuveData.categorie) {
      return res.status(400).json({
        success: false,
        message: 'Données obligatoires manquantes: titre, matiere, niveau, createdBy, schoolName, annee, categorie',
      });
    }

    // Préparer les données de l'épreuve
    const epreuvePayload = {
      ...epreuveData,
      correctionsCount: 0,
      hasCorrection: false,
      fichiers: []
    };

    // Récupérer les infos du fichier épreuve déjà uploadé sur Drive
    if (epreuveData.epreuveFileUrl) {
      console.log('📁 Fichier épreuve déjà sur Drive:', epreuveData.epreuveFileUrl);
      epreuvePayload.fichiers.push({
        nom: epreuveData.epreuveFileName || 'fichier.pdf',
        url: epreuveData.epreuveFileUrl,
        type: epreuveData.epreuveFileType || 'application/pdf',
        taille: parseInt(epreuveData.epreuveFileSize) || 0,
        uploadedAt: new Date().toISOString()
      });
    }

    // Créer l'épreuve
    const epreuveResult = await createEpreuveService(epreuvePayload);

    if (!epreuveResult.success) {
      return res.status(400).json(epreuveResult);
    }

    const corrections = [];

    // Créer les corrections si demandé
    if (epreuveData.createCorrection === 'true' && epreuveResult.data?.id) {
      console.log('📝 Traitement des corrections multiples...');
      
      // Les données de correction sont dans epreuveData.corrections
      console.log('🔍 Type de corrections:', typeof epreuveData.corrections);
      console.log('🔍 Contenu corrections:', JSON.stringify(epreuveData.corrections, null, 2));
      
      // Parser les corrections depuis l'objet corrections
      let correctionsData = [];
      
      // Si corrections est un objet avec des clés numériques ou un array
      if (epreuveData.corrections) {
        if (Array.isArray(epreuveData.corrections)) {
          correctionsData = epreuveData.corrections;
        } else if (typeof epreuveData.corrections === 'object') {
          // Convertir l'objet en array
          correctionsData = Object.values(epreuveData.corrections);
        }
      }
      
      console.log(`📊 Nombre de corrections à créer: ${correctionsData.length}`);
      
      for (let i = 0; i < correctionsData.length; i++) {
        try {
          const correctionData = correctionsData[i];
          console.log(`📝 Correction ${i} reçue:`, JSON.stringify(correctionData, null, 2));
          
          // Récupérer les données de la correction depuis l'objet
          const titre = correctionData.titre;
          const qualityLevel = correctionData.qualityLevel || 'standard';
          const commentaire = correctionData.commentaire || '';
          const correcteurNom = correctionData.correcteur?.nom;
          const correcteurPrenom = correctionData.correcteur?.prenom;
          const correcteurEmail = correctionData.correcteur?.email;
          const correcteurTelephone = correctionData.correcteur?.telephone || '';
          
          console.log(`📝 Correction ${i}:`, { titre, correcteurNom, correcteurPrenom, correcteurEmail });
          
          // Validation des champs obligatoires
          if (!titre || !correcteurNom || !correcteurPrenom || !correcteurEmail) {
            console.warn(`⚠️ Correction ${i} incomplète, ignorée`);
            continue;
          }

          const correctionPayload = {
            epreuveId: epreuveResult.data.id,
            titre: titre,
            qualityLevel: qualityLevel,
            commentaire: commentaire,
            annee: epreuveData.annee,
            createdBy: epreuveData.createdBy,
            correcteur: {
              nom: correcteurNom,
              prenom: correcteurPrenom,
              email: correcteurEmail,
              telephone: correcteurTelephone
            },
            fichiers: []
          };

          // Récupérer les infos du fichier correction déjà uploadé sur Drive
          const fileUrl = correctionData.fileUrl;
          const fileName = correctionData.fileName;
          const fileType = correctionData.fileType;
          const fileSize = correctionData.fileSize;
          
          if (fileUrl && fileUrl !== 'undefined') {
            console.log(`📁 Correction ${i} - Fichier sur Drive:`, fileUrl);
            
            correctionPayload.fichiers.push({
              nom: fileName || 'correction.pdf',
              url: fileUrl,
              type: fileType || 'application/pdf',
              taille: parseInt(fileSize) || 0,
              uploadedAt: new Date().toISOString()
            });
          }

          // Créer la correction
          const correctionResult = await createCorrectionService(correctionPayload);

          if (correctionResult.success) {
            console.log(`✅ Correction ${i} créée:`, correctionResult.data.id);
            corrections.push({
              id: correctionResult.data.id,
              titre: correctionResult.data.titre,
              qualityLevel: correctionResult.data.qualityLevel
            });
          }
        } catch (correctionError) {
          console.error(`❌ Erreur création correction ${i}:`, correctionError);
          // Continue avec les autres corrections
        }
      }
      
      // Mettre à jour l'épreuve dans Firestore avec les corrections créées
      if (corrections.length > 0) {
        console.log(`✅ ${corrections.length} correction(s) créée(s) avec succès`);
        console.log('📝 Mise à jour de l\'épreuve dans Firestore...');
        
        try {
          // Mettre à jour l'épreuve dans Firestore
          const { db, collections } = require('../../config/firebase.config');
          await db.collection(collections.epreuves).doc(epreuveResult.data.id).update({
            correctionsCount: corrections.length,
            hasCorrection: true,
            corrections: corrections
          });
          
          console.log('✅ Épreuve mise à jour avec les corrections');
          
          // Mettre à jour les données retournées
          epreuveResult.data.correctionsCount = corrections.length;
          epreuveResult.data.hasCorrection = true;
          epreuveResult.data.corrections = corrections;
        } catch (updateError) {
          console.error('❌ Erreur mise à jour épreuve:', updateError);
          // Continue sans bloquer
        }
      }
    }

    // Émettre une notification via Socket.IO
    socket.emitToAll('epreuve_created', {
      epreuve: epreuveResult.data,
      corrections: corrections,
      message: corrections.length > 0 ? `Nouvelle épreuve et ${corrections.length} correction(s) créées` : 'Nouvelle épreuve créée',
    });

    return res.status(201).json({
      success: true,
      message: corrections.length > 0 ? `Épreuve et ${corrections.length} correction(s) créées avec succès` : 'Épreuve créée avec succès',
      data: {
        epreuve: epreuveResult.data,
        corrections: corrections
      }
    });
  } catch (error) {
    console.error('❌ Erreur dans createEpreuve:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de l\'épreuve',
    });
  }
};
