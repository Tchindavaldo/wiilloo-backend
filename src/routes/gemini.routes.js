const express = require('express');
const router = express.Router();

const {
  ocrImageController,
  processDocumentController,
  getConversationController,
  getConversationsByUserController,
  deleteConversationController,
  ocrUpload,
  docUpload
} = require('../controllers/gemini');

/**
 * @swagger
 * components:
 *   schemas:
 *     OCRResult:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         extractedText:
 *           type: string
 *         confidence:
 *           type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 *     
 *     ProcessingResult:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         response:
 *           type: string
 *         query:
 *           type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 *         documentType:
 *           type: string
 *         conversationId:
 *           type: string
 *     
 *     Conversation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         epreuveId:
 *           type: string
 *         correctionId:
 *           type: string
 *         messages:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               id:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [user, assistant]
 *               content:
 *                 type: string
 *               metadata:
 *                 type: object
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *         status:
 *           type: string
 */

/**
 * @swagger
 * /api/gemini/ocr:
 *   post:
 *     summary: Extract text from image using OCR
 *     tags: [Gemini AI]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file to extract text from
 *             required:
 *               - image
 *     responses:
 *       200:
 *         description: Text extracted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/OCRResult'
 *       400:
 *         description: No image file provided
 *       500:
 *         description: Failed to extract text from image
 */
router.post('/ocr', ocrUpload.single('image'), ocrImageController);

/**
 * @swagger
 * /api/gemini/process:
 *   post:
 *     summary: Process document with AI and manage conversation
 *     tags: [Gemini AI]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               document:
 *                 type: string
 *                 format: binary
 *                 description: Document file to process (image, PDF, DOC, etc.) - OPTIONAL
 *               query:
 *                 type: string
 *                 description: Question or instruction (can be used without document for text chat)
 *               conversationId:
 *                 type: string
 *                 description: Existing conversation ID (optional)
 *               userId:
 *                 type: string
 *                 description: User ID for new conversation (required if no conversationId)
 *               epreuveId:
 *                 type: string
 *                 description: Related epreuve ID (optional)
 *               correctionId:
 *                 type: string
 *                 description: Related correction ID (optional)
 *             required:
 *               - query
 *     responses:
 *       200:
 *         description: Document processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/ProcessingResult'
 *       400:
 *         description: Missing required fields or file
 *       404:
 *         description: Conversation not found
 *       500:
 *         description: Failed to process document
 */
router.post('/process', docUpload.single('document'), processDocumentController);

/**
 * @swagger
 * /api/gemini/conversations/{conversationId}:
 *   get:
 *     summary: Get conversation by ID
 *     tags: [Gemini AI]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Conversation ID
 *     responses:
 *       200:
 *         description: Conversation retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Conversation'
 *       404:
 *         description: Conversation not found
 *       500:
 *         description: Failed to get conversation
 */
router.get('/conversations/:conversationId', getConversationController);

/**
 * @swagger
 * /api/gemini/users/{userId}/conversations:
 *   get:
 *     summary: Get conversations by user ID
 *     tags: [Gemini AI]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of conversations to return
 *     responses:
 *       200:
 *         description: Conversations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Conversation'
 *                 count:
 *                   type: integer
 *       500:
 *         description: Failed to get conversations
 */
router.get('/users/:userId/conversations', getConversationsByUserController);

/**
 * @swagger
 * /api/gemini/conversations/{conversationId}:
 *   delete:
 *     summary: Delete conversation
 *     tags: [Gemini AI]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Conversation ID
 *     responses:
 *       200:
 *         description: Conversation deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       500:
 *         description: Failed to delete conversation
 */
router.delete('/conversations/:conversationId', deleteConversationController);

module.exports = router;
