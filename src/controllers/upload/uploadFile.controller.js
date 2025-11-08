const googleDriveService = require('../../services/upload/googleDriveUpload.service');
const { addFileToDocumentService } = require('../../services/fichier/fichier.service');
const socket = require('../../../socket');
const fs = require('fs').promises;

/**
 * Contrôleur pour uploader un fichier vers Google Drive
 */
module.exports = async (req, res) => {
  console.log('📤 POST /api/upload - Upload de fichier');

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier fourni',
      });
    }

    const { schoolName, epreuveId, folderType, correctionId } = req.body;

    if (!schoolName || !epreuveId || !folderType) {
      await fs.unlink(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'schoolName, epreuveId et folderType sont obligatoires',
      });
    }

    if (!['exercice', 'correction'].includes(folderType)) {
      await fs.unlink(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'folderType doit être "exercice" ou "correction"',
      });
    }

    if (folderType === 'correction' && !correctionId) {
      await fs.unlink(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'correctionId est obligatoire pour les corrections',
      });
    }

    console.log(`📤 Upload pour ${schoolName}/${epreuveId}/${folderType}: ${req.file.originalname}`);

    socket.emitToAll('upload_progress', {
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      fileName: req.file.originalname,
      progress: 50,
      message: 'Upload vers Google Drive en cours...',
    });

    const result = await googleDriveService.uploadFile(
      req.file.path,
      req.file.originalname,
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      req.file.mimetype
    );

    try {
      await fs.unlink(req.file.path);
      console.log('✅ Fichier temporaire supprimé');
    } catch (unlinkError) {
      console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
    }

    socket.emitToAll('upload_progress', {
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      fileName: req.file.originalname,
      progress: 100,
      message: 'Upload terminé avec succès',
    });

    socket.emitToAll('file_uploaded', {
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      fileData: result,
      message: 'Fichier uploadé avec succès',
    });

    // Ajouter automatiquement le fichier au tableau fichiers du document
    const collection = folderType === 'exercice' ? 'epreuves' : 'corrections';
    const documentId = folderType === 'exercice' ? epreuveId : correctionId;
    
    if (documentId) {
      await addFileToDocumentService(collection, documentId, result);
      console.log(`✅ Fichier ajouté au tableau fichiers de ${collection}/${documentId}`);
    }

    return res.status(200).json({
      success: true,
      message: 'Fichier uploadé avec succès',
      data: result,
    });
  } catch (error) {
    console.error('❌ Erreur dans uploadFile:', error);

    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
      }
    }

    socket.emitToAll('upload_error', {
      message: 'Erreur lors de l\'upload du fichier',
      error: error.message,
    });

    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de l\'upload du fichier',
      error: error.message,
    });
  }
};

/**
 * Helper function pour uploader un fichier multer vers Google Drive
 * Utilisé lors de la création d'épreuves/corrections avec fichiers
 * @param {Object} multerFile - Fichier multer (req.file ou req.files[0])
 * @param {string} schoolName - Nom de l'école
 * @param {string} epreuveId - ID de l'épreuve
 * @param {string} folderType - Type de dossier ('exercice' ou 'correction')
 * @param {string} correctionId - ID de la correction (optionnel)
 * @returns {Object} Résultat de l'upload avec success, message, data
 */
const uploadFileFromMulter = async (multerFile, schoolName = 'temp', epreuveId = 'temp', folderType = 'exercice', correctionId = null) => {
  try {
    console.log('📁 uploadFileFromMulter:', multerFile.originalname);
    
    if (!multerFile) {
      return {
        success: false,
        message: 'Aucun fichier fourni'
      };
    }

    // Upload vers Google Drive
    const result = await googleDriveService.uploadFile(
      multerFile.path || multerFile.buffer, // Support both disk and memory storage
      multerFile.originalname,
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      multerFile.mimetype
    );

    // Nettoyer le fichier temporaire si c'est un fichier sur disque
    if (multerFile.path) {
      try {
        await fs.unlink(multerFile.path);
        console.log('✅ Fichier temporaire supprimé');
      } catch (unlinkError) {
        console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
      }
    }

    console.log('✅ Upload terminé:', result.originalName);

    return {
      success: true,
      message: 'Fichier uploadé avec succès',
      data: result
    };
  } catch (error) {
    console.error('❌ Erreur uploadFileFromMulter:', error);
    
    // Nettoyer le fichier temporaire en cas d'erreur
    if (multerFile.path) {
      try {
        await fs.unlink(multerFile.path);
      } catch (unlinkError) {
        console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
      }
    }

    return {
      success: false,
      message: 'Erreur lors de l\'upload du fichier',
      error: error.message
    };
  }
};

// Export du helper
module.exports.uploadFileFromMulter = uploadFileFromMulter;
