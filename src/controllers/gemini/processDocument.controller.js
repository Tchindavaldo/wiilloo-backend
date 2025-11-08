const { 
  processDocument, 
  createConversation, 
  addMessageToConversation, 
  getConversation 
} = require('../../services/gemini');
const { processDocumentWithMath } = require('../../services/gemini/processDocumentMath.service');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for document upload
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
    cb(null, 'doc-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images and documents
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'text/plain', 
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not supported'), false);
    }
  }
});

/**
 * Process Document Controller - Process document and manage conversation
 */
const processDocumentController = async (req, res) => {
  try {
    const { query, conversationId, userId, epreuveId, correctionId } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Query is required'
      });
    }

    // Document is optional - can chat without file
    const hasFile = !!req.file;

    const filePath = hasFile ? req.file.path : null;
    const mimeType = hasFile ? req.file.mimetype : null;

    let conversation;
    let conversationHistory = [];

    // Get or create conversation
    if (conversationId) {
      try {
        conversation = await getConversation(conversationId);
        conversationHistory = conversation.messages || [];
      } catch (error) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found'
        });
      }
    } else {
      // Create new conversation if userId is provided
      if (userId) {
        conversation = await createConversation(userId, epreuveId, correctionId);
      }
    }

    // Process document with Gemini using proper math formatting (or just text if no file)
    const processingResult = await processDocumentWithMath(filePath, mimeType, query, conversationHistory);

    // Add messages to conversation if conversation exists
    if (conversation) {
      // Add user message
      const metadata = hasFile ? {
        fileName: req.file.originalname,
        fileType: mimeType,
        fileSize: req.file.size
      } : {};
      
      await addMessageToConversation(
        conversation.id, 
        'user', 
        query, 
        metadata
      );

      // Add assistant response
      await addMessageToConversation(
        conversation.id, 
        'assistant', 
        processingResult.response
      );
    }

    // Clean up temporary file if it exists
    if (hasFile && filePath) {
      fs.unlinkSync(filePath);
    }

    // Emit socket event
    if (req.io) {
      req.io.emit('document_processed', {
        success: true,
        conversationId: conversation?.id,
        response: processingResult.response,
        timestamp: processingResult.timestamp
      });
    }

    res.status(200).json({
      success: true,
      message: 'Document processed successfully',
      data: {
        ...processingResult,
        conversationId: conversation?.id
      }
    });

  } catch (error) {
    console.error('Process Document Controller Error:', error);
    
    // Clean up temporary file if it exists
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: 'Failed to process document',
      error: error.message
    });
  }
};

module.exports = {
  processDocumentController,
  upload
};
