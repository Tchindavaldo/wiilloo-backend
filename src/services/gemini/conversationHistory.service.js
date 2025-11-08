const { db } = require('../../config/firebase.config');

/**
 * Create a new conversation
 * @param {string} userId - User ID
 * @param {string} epreuveId - Epreuve ID (optional)
 * @param {string} correctionId - Correction ID (optional)
 * @returns {Promise<Object>} - Created conversation
 */
const createConversation = async (userId, epreuveId = null, correctionId = null) => {
  try {
    const conversationData = {
      userId,
      epreuveId,
      correctionId,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active'
    };
    
    const conversationRef = await db.collection('conversations').add(conversationData);
    
    return {
      id: conversationRef.id,
      ...conversationData
    };
  } catch (error) {
    console.error('Error creating conversation:', error);
    throw new Error(`Failed to create conversation: ${error.message}`);
  }
};

/**
 * Add message to conversation
 * @param {string} conversationId - Conversation ID
 * @param {string} role - Message role (user, assistant)
 * @param {string} content - Message content
 * @param {Object} metadata - Additional metadata (file info, etc.)
 * @returns {Promise<Object>} - Updated conversation
 */
const addMessageToConversation = async (conversationId, role, content, metadata = {}) => {
  try {
    const conversationRef = db.collection('conversations').doc(conversationId);
    const conversationDoc = await conversationRef.get();
    
    if (!conversationDoc.exists) {
      throw new Error('Conversation not found');
    }
    
    const conversation = conversationDoc.data();
    const newMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role,
      content,
      metadata,
      timestamp: new Date().toISOString()
    };
    
    const updatedMessages = [...conversation.messages, newMessage];
    
    await conversationRef.update({
      messages: updatedMessages,
      updatedAt: new Date().toISOString()
    });
    
    return {
      id: conversationId,
      ...conversation,
      messages: updatedMessages
    };
  } catch (error) {
    console.error('Error adding message to conversation:', error);
    throw new Error(`Failed to add message: ${error.message}`);
  }
};

/**
 * Get conversation by ID
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<Object>} - Conversation data
 */
const getConversation = async (conversationId) => {
  try {
    const conversationDoc = await db.collection('conversations').doc(conversationId).get();
    
    if (!conversationDoc.exists) {
      throw new Error('Conversation not found');
    }
    
    return {
      id: conversationDoc.id,
      ...conversationDoc.data()
    };
  } catch (error) {
    console.error('Error getting conversation:', error);
    throw new Error(`Failed to get conversation: ${error.message}`);
  }
};

/**
 * Get conversations by user ID
 * @param {string} userId - User ID
 * @param {number} limit - Number of conversations to return
 * @returns {Promise<Array>} - Array of conversations
 */
const getConversationsByUser = async (userId, limit = 20) => {
  try {
    const conversationsSnapshot = await db.collection('conversations')
      .where('userId', '==', userId)
      .orderBy('updatedAt', 'desc')
      .limit(limit)
      .get();
    
    const conversations = [];
    conversationsSnapshot.forEach(doc => {
      conversations.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return conversations;
  } catch (error) {
    console.error('Error getting conversations by user:', error);
    throw new Error(`Failed to get conversations: ${error.message}`);
  }
};

/**
 * Delete conversation
 * @param {string} conversationId - Conversation ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteConversation = async (conversationId) => {
  try {
    await db.collection('conversations').doc(conversationId).delete();
    return true;
  } catch (error) {
    console.error('Error deleting conversation:', error);
    throw new Error(`Failed to delete conversation: ${error.message}`);
  }
};

module.exports = {
  createConversation,
  addMessageToConversation,
  getConversation,
  getConversationsByUser,
  deleteConversation
};
