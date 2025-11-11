const googleDriveService = require('../../services/upload/googleDriveUpload.service');
const fs = require('fs').promises;

/**
 * Contrôleur pour uploader un fichier temporaire (demande de correction)
 * Structure: API/WIILLOO/IMAGES/correction_request/date_request/
 * @param {Object} req - Requête HTTP avec fichier
 * @param {Object} res - Réponse HTTP
 */
exports.uploadTempFile = async (req, res) => {
  console.log('📤 POST /api/upload/temp - Upload fichier temporaire');

  try {
    // Vérifier qu'un fichier a été uploadé
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier fourni',
      });
    }

    // Récupérer le userId depuis le body ou query
    const userId = req.body.userId || req.query.userId;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId est obligatoire',
      });
    }

    console.log(`📤 Upload temporaire: ${req.file.originalname} pour user ${userId}`);

    // Générer la date de la demande (format: YYYY-MM-DD_HH-mm)
    const now = new Date();
    const dateRequest = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}-${String(now.getMinutes()).padStart(2, '0')}`;

    // Uploader le fichier vers Google Drive
    const result = await googleDriveService.uploadCorrectionRequestFile(
      req.file.path,
      req.file.originalname,
      dateRequest,
      userId,
      req.file.mimetype
    );

    // Supprimer le fichier temporaire après upload
    try {
      await fs.unlink(req.file.path);
      console.log('✅ Fichier temporaire supprimé');
    } catch (unlinkError) {
      console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
    }

    // Calculer la taille en format lisible
    const sizeInKB = Math.round(result.size / 1024);
    const sizeFormatted = sizeInKB > 1024 
      ? `${(sizeInKB / 1024).toFixed(2)} MB` 
      : `${sizeInKB} KB`;

    // Extraire l'extension du fichier
    const fileExtension = req.file.originalname.split('.').pop().toUpperCase();

    return res.status(200).json({
      success: true,
      message: 'Fichier uploadé avec succès',
      data: {
        originalName: result.fileName,
        name: result.fileName,
        url: result.fileUrl,
        driveFileId: result.fileId,
        size: sizeFormatted,
        type: fileExtension,
        mimetype: result.mimeType,
      },
    });
  } catch (error) {
    console.error('❌ Erreur dans uploadTempFile:', error);

    // Supprimer le fichier temporaire en cas d'erreur
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.warn('⚠️  Impossible de supprimer le fichier temporaire:', unlinkError.message);
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'upload vers Google Drive',
      error: error.message,
    });
  }
};
