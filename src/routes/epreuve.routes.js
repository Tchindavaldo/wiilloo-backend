const express = require('express');
const multer = require('multer');
const router = express.Router();
const epreuveController = require('../controllers/epreuve');

/**
 * Routes pour les épreuves
 * Utilise les contrôleurs modulaires importés depuis index.js
 */

// Configuration multer pour l'upload de fichiers
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    // Validation étendue des types de fichiers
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
    
    // Vérifier l'extension (plus fiable)
    const fileName = file.originalname.toLowerCase();
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));
    
    // Accepter si l'extension est valide OU si le type MIME est valide
    const hasValidType = allowedTypes.includes(file.mimetype);
    
    console.log('📁 Validation fichier épreuve:', {
      originalName: file.originalname,
      mimetype: file.mimetype,
      hasValidExtension,
      hasValidType
    });
    
    if (hasValidExtension || hasValidType) {
      console.log('✅ Fichier accepté');
      cb(null, true);
    } else {
      console.error('❌ Format non supporté:', file.mimetype, fileName);
      cb(new Error('Format de fichier non supporté. Utilisez PDF, DOC ou DOCX.'), false);
    }
  }
});

// GET /api/epreuves - Récupérer toutes les épreuves avec pagination
router.get('/', epreuveController.getEpreuves);

// GET /api/epreuves/:id - Récupérer une épreuve par son ID
router.get('/:id', epreuveController.getEpreuveById);

// POST /api/epreuves - Créer une nouvelle épreuve avec support d'upload
// Utiliser .any() pour accepter tous les fichiers (corrections multiples dynamiques)
router.post('/', upload.any(), epreuveController.createEpreuve);

// PUT /api/epreuves/:id - Mettre à jour une épreuve
router.put('/:id', epreuveController.updateEpreuve);

// DELETE /api/epreuves/:id - Supprimer une épreuve
router.delete('/:id', epreuveController.deleteEpreuve);

// PATCH /api/epreuves/:id/archive - Archiver une épreuve
router.patch('/:id/archive', epreuveController.archiveEpreuve);

module.exports = router;
