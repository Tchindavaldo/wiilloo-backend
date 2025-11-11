const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload');
const uploadTempController = require('../controllers/upload/uploadTempFile.controller');
const { upload, handleUploadError } = require('../middleware/upload.middleware');

/**
 * Routes pour l'upload et téléchargement de fichiers
 * Utilise les contrôleurs modulaires importés depuis index.js
 */

// POST /api/upload - Uploader un fichier (multipart/form-data)
router.post(
  '/',
  upload.single('file'),
  handleUploadError,
  uploadController.uploadFile
);

// POST /api/upload/temp - Upload temporaire pour demandes de correction
router.post('/temp', upload.single('file'), handleUploadError, uploadTempController.uploadTempFile);

// POST /api/upload/temp-old - Ancienne route temporaire (à supprimer plus tard)
router.post('/temp-old', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier fourni'
      });
    }

    // Validation étendue du type de fichier (par extension ET type MIME)
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      // WPS Office et autres alternatives
      'application/wps-office.docx',
      'application/wps-office.doc',
      'application/wps-office.pdf',
      // LibreOffice / OpenOffice
      'application/vnd.oasis.opendocument.text',
      'application/vnd.sun.xml.writer',
      // Autres formats compatibles
      'application/vnd.wordperfect',
      'application/rtf',
      'text/rtf',
      // Types génériques parfois détectés
      'application/octet-stream'
    ];

    const allowedExtensions = ['.pdf', '.doc', '.docx', '.odt', '.rtf'];
    
    // Vérifier l'extension (plus fiable que le type MIME)
    const fileName = req.file.originalname.toLowerCase();
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));
    
    // Accepter si l'extension est valide OU si le type MIME est dans la liste
    const hasValidType = allowedTypes.includes(req.file.mimetype);
    
    console.log('📁 Validation fichier temp:', {
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      hasValidExtension,
      hasValidType
    });

    if (!hasValidExtension && !hasValidType) {
      console.error('❌ Format non supporté:', req.file.mimetype, fileName);
      return res.status(400).json({
        success: false,
        message: 'Format de fichier non supporté. Utilisez PDF, DOC ou DOCX.'
      });
    }
    
    console.log('✅ Fichier validé avec succès');
    
    // Upload directement vers Google Drive
    console.log('🚀 Upload vers Google Drive...');
    const googleDriveService = require('../services/upload/googleDriveUpload.service');
    
    try {
      const driveResult = await googleDriveService.uploadFile(
        req.file.path,
        req.file.originalname,
        'temp', // schoolName temporaire
        'temp', // epreuveId temporaire
        'exercice', // folderType par défaut
        null, // pas de correctionId
        req.file.mimetype
      );
      
      // Nettoyer le fichier temporaire
      const fs = require('fs').promises;
      try {
        await fs.unlink(req.file.path);
        console.log('✅ Fichier temporaire supprimé');
      } catch (unlinkError) {
        console.warn('⚠️ Impossible de supprimer le fichier temporaire:', unlinkError.message);
      }
      
      console.log('✅ Upload Google Drive réussi');
      console.log('📦 Type de driveResult:', typeof driveResult);
      console.log('📦 Clés disponibles:', Object.keys(driveResult));
      console.log('📦 Contenu complet driveResult:', JSON.stringify(driveResult, null, 2));
      
      // Vérifier structure du résultat
      console.log('🔍 driveResult.success:', driveResult.success);
      console.log('🔍 driveResult.fileName:', driveResult.fileName);
      console.log('🔍 driveResult.fileUrl:', driveResult.fileUrl);
      console.log('🔍 driveResult.fileId:', driveResult.fileId);
      
      // Le service peut retourner les données de plusieurs façons
      // Essayer d'accéder aux propriétés de manière sécurisée
      const responseData = {
        originalName: driveResult.fileName || req.file.originalname,
        mimetype: driveResult.mimeType || req.file.mimetype,
        size: driveResult.size || req.file.size,
        url: driveResult.fileUrl || driveResult.downloadUrl || '',
        driveFileId: driveResult.fileId || ''
      };
      
      console.log('📤 Données envoyées au client:', responseData);
      
      // Retourner les informations du fichier uploadé sur Drive
      res.json({
        success: true,
        message: 'Fichier uploadé vers Google Drive avec succès',
        data: responseData
      });
    } catch (driveError) {
      console.error('❌ Erreur upload Google Drive:', driveError);
      
      // Nettoyer le fichier temporaire même en cas d'erreur
      const fs = require('fs').promises;
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.warn('⚠️ Impossible de supprimer le fichier temporaire:', unlinkError.message);
      }
      
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'upload vers Google Drive',
        error: driveError.message
      });
    }
  } catch (error) {
    console.error('❌ Erreur upload temporaire:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'upload temporaire'
    });
  }
});

// POST /api/upload/base64 - Uploader un fichier depuis base64
router.post('/base64', uploadController.uploadFileFromBase64);

// GET /api/upload/download/:fileId - Télécharger un fichier depuis Google Drive
router.get('/download/:fileId', uploadController.downloadFile);

module.exports = router;
