const { extractTextFromImage } = require('../../services/gemini');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../../uploads/temp');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'ocr-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

/**
 * OCR Image Controller - Extract text from uploaded image
 */
const ocrImageController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const imagePath = req.file.path;
    const mimeType = req.file.mimetype;

    // Extract text from image using Gemini
    const ocrResult = await extractTextFromImage(imagePath, mimeType);

    // Clean up temporary file
    fs.unlinkSync(imagePath);

    // Emit socket event
    if (req.io) {
      req.io.emit('ocr_completed', {
        success: true,
        extractedText: ocrResult.extractedText,
        timestamp: ocrResult.timestamp
      });
    }

    res.status(200).json({
      success: true,
      message: 'Text extracted successfully',
      data: ocrResult
    });

  } catch (error) {
    console.error('OCR Controller Error:', error);
    
    // Clean up temporary file if it exists
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: 'Failed to extract text from image',
      error: error.message
    });
  }
};

module.exports = {
  ocrImageController,
  upload
};
