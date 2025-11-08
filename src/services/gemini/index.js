const { extractTextFromImage } = require('./ocrImage.service');
const { processDocument } = require('./processDocument.service');
const { 
  createConversation,
  addMessageToConversation,
  getConversation,
  getConversationsByUser,
  deleteConversation
} = require('./conversationHistory.service');

module.exports = {
  extractTextFromImage,
  processDocument,
  createConversation,
  addMessageToConversation,
  getConversation,
  getConversationsByUser,
  deleteConversation
};
