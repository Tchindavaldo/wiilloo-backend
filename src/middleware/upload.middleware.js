const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Créer le dossier uploads s'il n'existe pas
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('✅ Dossier uploads créé');
}

// Configuration du stockage avec multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Générer un nom de fichier unique
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    cb(null, `${nameWithoutExt}-${uniqueSuffix}${ext}`);
  },
});

// Filtre pour les types de fichiers acceptés
const fileFilter = (req, file, cb) => {
  // Types MIME acceptés
  const allowedMimes = [
    // PDF
    'application/pdf',
    
    // Microsoft Word
    'application/msword', // .doc
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    
    // WPS Office et autres alternatives Office
    'application/wps-office.docx',
    'application/wps-office.doc',
    'application/wps-office.pdf',
    
    // LibreOffice / OpenOffice
    'application/vnd.oasis.opendocument.text', // .odt
    'application/vnd.sun.xml.writer', // .sxw
    
    // Autres formats Word compatibles
    'application/vnd.wordperfect',
    'application/rtf',
    'text/rtf',
    
    // Microsoft Excel (pour compatibilité future)
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    
    // Images (pour compatibilité future)
    'image/jpeg',
    'image/png',
    'image/gif',
    
    // Texte plain
    'text/plain',
    
    // Octet-stream (fallback pour fichiers dont le mimetype n'est pas détecté correctement)
    'application/octet-stream',
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Type de fichier non autorisé: ${file.mimetype}`), false);
  }
};

// Configuration de multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // Limite de 50 MB
  },
});

// Middleware pour gérer les erreurs d'upload
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Le fichier est trop volumineux. Taille maximale: 50 MB',
      });
    }
    return res.status(400).json({
      success: false,
      message: `Erreur d'upload: ${err.message}`,
    });
  } else if (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  next();
};

module.exports = {
  upload,
  handleUploadError,
};
