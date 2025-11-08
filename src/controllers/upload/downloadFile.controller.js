const googleDriveService = require('../../services/upload/googleDriveUpload.service');
const { findDocumentByFileIdService, incrementDownloadCountService } = require('../../services/download/downloadTracking.service');

/**
 * Contrôleur pour télécharger un fichier depuis Google Drive
 */
module.exports = async (req, res) => {
  console.log('📥 GET /api/download/:fileId - Téléchargement de fichier');

  try {
    const { fileId } = req.params;

    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: 'ID du fichier non fourni',
      });
    }

    console.log(`📥 GET /api/upload/download/${fileId} - Téléchargement fichier`);

    // Trouver le document qui contient ce fichier
    const documentResult = await findDocumentByFileIdService(fileId);
    
    if (documentResult.success) {
      // Incrémenter le compteur de téléchargements
      await incrementDownloadCountService(documentResult.collection, documentResult.documentId);
      console.log(`📊 Compteur téléchargement incrémenté pour ${documentResult.collection}/${documentResult.documentId}`);
    }

    const result = await googleDriveService.downloadFile(fileId);

    // Configurer les headers pour le téléchargement
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    res.setHeader('Content-Type', result.mimeType);
    if (result.size) {
      res.setHeader('Content-Length', result.size);
    }

    // Stream le fichier vers la réponse
    result.data.pipe(res);

    result.data.on('error', (error) => {
      console.error('❌ Erreur lors du streaming du fichier:', error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Erreur lors du téléchargement du fichier',
          error: error.message,
        });
      }
    });

    fileStream.data.on('end', () => {
      console.log('✅ Fichier téléchargé avec succès');
    });

  } catch (error) {
    console.error('❌ Erreur dans downloadFile:', error);
    
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: 'Erreur serveur lors du téléchargement du fichier',
        error: error.message,
      });
    }
  }
};
