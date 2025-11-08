const { ocrImageController, upload: ocrUpload } = require('./ocrImage.controller');
const { processDocumentController, upload: docUpload } = require('./processDocument.controller');
const { 
  getConversationController, 
  getConversationsByUserController, 
  deleteConversationController 
} = require('./conversation.controller');

module.exports = {
  ocrImageController,
  processDocumentController,
  getConversationController,
  getConversationsByUserController,
  deleteConversationController,
  ocrUpload,
  docUpload
};
