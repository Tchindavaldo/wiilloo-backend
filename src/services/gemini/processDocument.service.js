const { getGeminiModel, getGeminiVisionModel } = require('./gemini.config');
const fs = require('fs');
const path = require('path');

/**
 * Process document (image or text) and generate analysis/response
 * @param {string|null} filePath - Path to the document file (optional)
 * @param {string|null} mimeType - MIME type of the document (optional)
 * @param {string} userQuery - User's question about the document
 * @param {Array} conversationHistory - Previous conversation history
 * @returns {Promise<Object>} - Processing result and response
 */
const processDocument = async (filePath, mimeType, userQuery, conversationHistory = []) => {
  try {
    let model;
    let prompt;
    let parts = [];
    
    // Build conversation context
    let contextPrompt = '';
    if (conversationHistory && conversationHistory.length > 0) {
      contextPrompt = '\n\nHistorique de conversation:\n';
      conversationHistory.forEach((msg, index) => {
        contextPrompt += `${index + 1}. ${msg.role}: ${msg.content}\n`;
      });
    }
    
    // Check if we have a file and what type it is
    if (!filePath || !mimeType) {
      // No file - just text conversation
      model = getGeminiModel();
      
      prompt = `
      Tu es un assistant éducatif spécialisé dans l'analyse d'épreuves et de documents scolaires.
      
      Question de l'utilisateur: "${userQuery}"
      
      ${contextPrompt}
      
      IMPORTANT - Règles de formatage :
      - N'utilise JAMAIS de LaTeX ou de symboles mathématiques complexes comme $, \\, {}, etc.
      - Utilise uniquement du texte simple et lisible
      - Pour les indices, écris u_0, u_1, u_n au lieu de $u_0$, $u_1$, $u_n$
      - Pour les exposants, écris 2^n au lieu de $2^n$
      - Pour les fractions, écris (a+b)/2 au lieu de \\frac{a+b}{2}
      - Utilise des caractères simples : ≠, ≈, ×, ÷, ≤, ≥
      
      Fournis une réponse détaillée et pédagogique. Si c'est une question sur les mathématiques, sciences, ou toute autre matière scolaire, explique clairement les concepts et donne des exemples si nécessaire.
      
      Réponds de manière claire et structurée avec un formatage simple et lisible.
      `;
      
      parts = [prompt];
      
    } else if (mimeType.startsWith('image/')) {
      model = getGeminiVisionModel();
      
      // Read the image file
      const imageData = fs.readFileSync(filePath);
      const base64Image = imageData.toString('base64');
      
      const imagePart = {
        inlineData: {
          data: base64Image,
          mimeType: mimeType
        }
      };
      
      prompt = `
      Tu es un assistant éducatif spécialisé dans l'analyse d'épreuves et de documents scolaires.
      
      Analyse ce document/image d'épreuve et réponds à la question suivante: "${userQuery}"
      
      ${contextPrompt}
      
      IMPORTANT - Règles de formatage :
      - N'utilise JAMAIS de LaTeX ou de symboles mathématiques complexes comme $, \\, {}, etc.
      - Utilise uniquement du texte simple et lisible
      - Pour les indices, écris u_0, u_1, u_n au lieu de $u_0$, $u_1$, $u_n$
      - Pour les exposants, écris 2^n au lieu de $2^n$
      - Pour les fractions, écris (a+b)/2 au lieu de \\frac{a+b}{2}
      - Utilise des caractères simples : ≠, ≈, ×, ÷, ≤, ≥
      
      Fournis une réponse détaillée et pédagogique. Si c'est une épreuve:
      - Analyse le contenu
      - Identifie les concepts clés
      - Propose des explications ou corrections si demandé
      - Donne des conseils méthodologiques
      
      Réponds de manière claire et structurée avec un formatage simple et lisible.
      `;
      
      parts = [prompt, imagePart];
      
    } else {
      // For text documents (PDF, DOC, etc.)
      model = getGeminiModel();
      
      // For now, we'll handle text extraction from text files
      // For PDF/DOC, you might need additional libraries like pdf-parse
      let documentContent = '';
      
      if (mimeType === 'text/plain' || path.extname(filePath) === '.txt') {
        documentContent = fs.readFileSync(filePath, 'utf8');
      } else {
        // For other document types, we'll need to implement specific parsers
        documentContent = 'Document content extraction not yet implemented for this file type.';
      }
      
      prompt = `
      Tu es un assistant éducatif spécialisé dans l'analyse d'épreuves et de documents scolaires.
      
      Voici le contenu du document:
      "${documentContent}"
      
      Question de l'utilisateur: "${userQuery}"
      
      ${contextPrompt}
      
      Fournis une réponse détaillée et pédagogique basée sur le contenu du document.
      Si c'est une épreuve, analyse les questions, propose des corrections ou explications.
      
      Réponds de manière claire et structurée.
      `;
      
      parts = [prompt];
    }
    
    // Generate content
    const result = await model.generateContent(parts);
    const response = await result.response;
    const generatedResponse = response.text();
    
    return {
      success: true,
      response: generatedResponse,
      query: userQuery,
      timestamp: new Date().toISOString(),
      documentType: !filePath ? 'text' : (mimeType.startsWith('image/') ? 'image' : 'document')
    };
    
  } catch (error) {
    console.error('Error processing document:', error);
    throw new Error(`Document processing failed: ${error.message}`);
  }
};

module.exports = {
  processDocument
};
