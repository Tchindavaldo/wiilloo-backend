const googleDriveService = require('../../services/upload/googleDriveUpload.service');
const socket = require('../../../socket');
const fs = require('fs').promises;

/**
 * Contrôleur pour uploader un fichier vers Google Drive
 * @param {Object} req - Requête HTTP avec fichier
 * @param {Object} res - Réponse HTTP
 */
exports.uploadFile = async (req, res) => {
  console.log('📤 POST /api/upload - Upload de fichier');

  try {
    // Vérifier qu'un fichier a été uploadé
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier fourni',
      });
    }

    // Récupérer les métadonnées depuis le body
    const { entityType, entityId } = req.body;

    if (!entityType || !entityId) {
      // Supprimer le fichier temporaire
      await fs.unlink(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'entityType et entityId sont obligatoires',
      });
    }

    // Valider le type d'entité
    if (!['epreuves', 'corrections'].includes(entityType)) {
      await fs.unlink(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'entityType doit être "epreuves" ou "corrections"',
      });
    }

    console.log(`📤 Upload pour ${entityType}/${entityId}: ${req.file.originalname}`);

    // Émettre la progression via Socket.IO
    socket.emitToAll('upload_progress', {
      entityType,
      entityId,
      fileName: req.file.originalname,
      progress: 50,
      message: 'Upload vers Google Drive en cours...',
    });

    // Uploader le fichier vers Google Drive
    const result = await googleDriveService.uploadFile(
      req.file.path,
      req.file.originalname,
      entityType,
      entityId,
      req.file.mimetype
    );

    // Supprimer le fichier temporaire après upload
    try {
      await fs.unlink(req.file.path);
      console.log('✅ Fichier temporaire supprimé');
    } catch (unlinkError) {
      console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
    }

    // Émettre la fin de l'upload via Socket.IO
    socket.emitToAll('upload_progress', {
      entityType,
      entityId,
      fileName: req.file.originalname,
      progress: 100,
      message: 'Upload terminé avec succès',
    });

    socket.emitToAll('file_uploaded', {
      entityType,
      entityId,
      fileData: result,
      message: 'Fichier uploadé avec succès',
    });

    return res.status(200).json({
      success: true,
      message: 'Fichier uploadé avec succès',
      data: result,
    });
  } catch (error) {
    console.error('❌ Erreur dans uploadFile:', error);

    // Supprimer le fichier temporaire en cas d'erreur
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
      }
    }

    // Émettre l'erreur via Socket.IO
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
 * Contrôleur pour uploader un fichier depuis un buffer (base64)
 * @param {Object} req - Requête HTTP avec données base64
 * @param {Object} res - Réponse HTTP
 */
exports.uploadFileFromBase64 = async (req, res) => {
  console.log('📤 POST /api/upload/base64 - Upload depuis base64');

  try {
    const { fileData, fileName, entityType, entityId, mimeType } = req.body;

    if (!fileData || !fileName || !entityType || !entityId) {
      return res.status(400).json({
        success: false,
        message: 'Données manquantes: fileData, fileName, entityType, entityId sont obligatoires',
      });
    }

    // Valider le type d'entité
    if (!['epreuves', 'corrections'].includes(entityType)) {
      return res.status(400).json({
        success: false,
        message: 'entityType doit être "epreuves" ou "corrections"',
      });
    }

    console.log(`📤 Upload base64 pour ${entityType}/${entityId}: ${fileName}`);

    // Convertir base64 en buffer
    const buffer = Buffer.from(fileData, 'base64');

    // Émettre la progression via Socket.IO
    socket.emitToAll('upload_progress', {
      entityType,
      entityId,
      fileName,
      progress: 50,
      message: 'Upload vers Google Drive en cours...',
    });

    // Uploader le fichier vers Google Drive
    const result = await googleDriveService.uploadFileFromBuffer(
      buffer,
      fileName,
      entityType,
      entityId,
      mimeType || 'application/octet-stream'
    );

    // Émettre la fin de l'upload via Socket.IO
    socket.emitToAll('upload_progress', {
      entityType,
      entityId,
      fileName,
      progress: 100,
      message: 'Upload terminé avec succès',
    });

    socket.emitToAll('file_uploaded', {
      entityType,
      entityId,
      fileData: result,
      message: 'Fichier uploadé avec succès',
    });

    return res.status(200).json({
      success: true,
      message: 'Fichier uploadé avec succès',
      data: result,
    });
  } catch (error) {
    console.error('❌ Erreur dans uploadFileFromBase64:', error);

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
