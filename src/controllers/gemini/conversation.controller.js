const { 
  getConversation, 
  getConversationsByUser, 
  deleteConversation 
} = require('../../services/gemini');

/**
 * Get conversation by ID
 */
const getConversationController = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: 'Conversation ID is required'
      });
    }

    const conversation = await getConversation(conversationId);

    res.status(200).json({
      success: true,
      message: 'Conversation retrieved successfully',
      data: conversation
    });

  } catch (error) {
    console.error('Get Conversation Controller Error:', error);
    
    if (error.message.includes('not found')) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to get conversation',
      error: error.message
    });
  }
};

/**
 * Get conversations by user ID
 */
const getConversationsByUserController = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 20 } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const conversations = await getConversationsByUser(userId, parseInt(limit));

    res.status(200).json({
      success: true,
      message: 'Conversations retrieved successfully',
      data: conversations,
      count: conversations.length
    });

  } catch (error) {
    console.error('Get Conversations By User Controller Error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to get conversations',
      error: error.message
    });
  }
};

/**
 * Delete conversation
 */
const deleteConversationController = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: 'Conversation ID is required'
      });
    }

    await deleteConversation(conversationId);

    // Emit socket event
    if (req.io) {
      req.io.emit('conversation_deleted', {
        conversationId,
        timestamp: new Date().toISOString()
      });
    }

    res.status(200).json({
      success: true,
      message: 'Conversation deleted successfully'
    });

  } catch (error) {
    console.error('Delete Conversation Controller Error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to delete conversation',
      error: error.message
    });
  }
};

module.exports = {
  getConversationController,
  getConversationsByUserController,
  deleteConversationController
};
