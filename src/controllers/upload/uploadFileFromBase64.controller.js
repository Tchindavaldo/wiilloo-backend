const googleDriveService = require('../../services/upload/googleDriveUpload.service');
const { addFileToDocumentService } = require('../../services/fichier/fichier.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour uploader un fichier depuis un buffer (base64)
 */
module.exports = async (req, res) => {
  console.log('📤 POST /api/upload/base64 - Upload depuis base64');

  try {
    const { fileData, fileName, schoolName, epreuveId, folderType, correctionId, mimeType } = req.body;

    if (!fileData || !fileName || !schoolName || !epreuveId || !folderType) {
      return res.status(400).json({
        success: false,
        message: 'Données manquantes: fileData, fileName, schoolName, epreuveId, folderType sont obligatoires',
      });
    }

    if (!['exercice', 'correction'].includes(folderType)) {
      return res.status(400).json({
        success: false,
        message: 'folderType doit être "exercice" ou "correction"',
      });
    }

    if (folderType === 'correction' && !correctionId) {
      return res.status(400).json({
        success: false,
        message: 'correctionId est obligatoire pour les corrections',
      });
    }

    console.log(`📤 Upload base64 pour ${schoolName}/${epreuveId}/${folderType}: ${fileName}`);

    const buffer = Buffer.from(fileData, 'base64');

    socket.emitToAll('upload_progress', {
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      fileName,
      progress: 50,
      message: 'Upload vers Google Drive en cours...',
    });

    const result = await googleDriveService.uploadFileFromBuffer(
      buffer,
      fileName,
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      mimeType || 'application/octet-stream'
    );

    socket.emitToAll('upload_progress', {
      schoolName,
      epreuveId,
      folderType,
      correctionId,
      fileName,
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
