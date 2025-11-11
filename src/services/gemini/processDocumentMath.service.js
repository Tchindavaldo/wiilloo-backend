const { getGeminiModel, getGeminiVisionModel } = require('./gemini.config');
const { retryWithBackoff } = require('./retryHelper');
const fs = require('fs');
const path = require('path');

/**
 * Process document (image or text) and generate analysis/response with proper math formatting
 * @param {string|null} filePath - Path to the document file (optional)
 * @param {string|null} mimeType - MIME type of the document (optional)
 * @param {string} userQuery - User's question about the document
 * @param {Array} conversationHistory - Previous conversation history
 * @returns {Promise<Object>} - Processing result and response
 */
const processDocumentWithMath = async (filePath, mimeType, userQuery, conversationHistory = []) => {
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
      
      IMPORTANT - Règles de formatage mathématique :
      - Utilise les caractères Unicode pour les vrais symboles mathématiques
      - Pour les indices : u₀, u₁, uₙ (caractères Unicode subscript)
      - Pour les exposants : 2ⁿ, x², x³ (caractères Unicode superscript)
      - Pour les fractions : utilise les caractères de fraction Unicode comme ½, ¼, ¾ ou écris avec la barre de fraction ⁄
      - Utilise les vrais symboles : ≠, ≈, ×, ÷, ≤, ≥, ∈, ∉, ∞, √, ∑, ∏, ∫
      - Pour les ensembles : ℕ, ℤ, ℚ, ℝ, ℂ
      - Pour les opérations : ± ∓ ∘ ∆ ∇
      - Exemples : u₀ = 2, uₙ₊₁ = 2uₙ - 1, f(x) = x² + 3x - 5, ∑ᵢ₌₁ⁿ i = n(n+1)⁄2
      
      Fournis une réponse détaillée et pédagogique. Si c'est une question sur les mathématiques, sciences, ou toute autre matière scolaire, explique clairement les concepts et donne des exemples si nécessaire.
      
      Réponds de manière claire et structurée avec un formatage mathématique Unicode approprié.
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
      
      IMPORTANT - Règles de formatage mathématique :
      - Utilise les caractères Unicode pour les vrais symboles mathématiques
      - Pour les indices : u₀, u₁, uₙ (caractères Unicode subscript)
      - Pour les exposants : 2ⁿ, x², x³ (caractères Unicode superscript)
      - Pour les fractions : utilise les caractères de fraction Unicode comme ½, ¼, ¾ ou écris avec la barre de fraction ⁄
      - Utilise les vrais symboles : ≠, ≈, ×, ÷, ≤, ≥, ∈, ∉, ∞, √, ∑, ∏, ∫
      - Pour les ensembles : ℕ, ℤ, ℚ, ℝ, ℂ
      - Pour les opérations : ± ∓ ∘ ∆ ∇
      - Exemples : u₀ = 2, uₙ₊₁ = 2uₙ - 1, f(x) = x² + 3x - 5, ∑ᵢ₌₁ⁿ i = n(n+1)⁄2
      
      Fournis une réponse détaillée et pédagogique. Si c'est une épreuve:
      - Analyse le contenu
      - Identifie les concepts clés
      - Propose des explications ou corrections si demandé
      - Donne des conseils méthodologiques
      
      Réponds de manière claire et structurée avec un formatage mathématique Unicode approprié.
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
      
      IMPORTANT - Règles de formatage mathématique :
      - Utilise les caractères Unicode pour les vrais symboles mathématiques
      - Pour les indices : u₀, u₁, uₙ (caractères Unicode subscript)
      - Pour les exposants : 2ⁿ, x², x³ (caractères Unicode superscript)
      - Pour les fractions : utilise les caractères de fraction Unicode comme ½, ¼, ¾ ou écris avec la barre de fraction ⁄
      - Utilise les vrais symboles : ≠, ≈, ×, ÷, ≤, ≥, ∈, ∉, ∞, √, ∑, ∏, ∫
      - Pour les ensembles : ℕ, ℤ, ℚ, ℝ, ℂ
      - Pour les opérations : ± ∓ ∘ ∆ ∇
      - Exemples : u₀ = 2, uₙ₊₁ = 2uₙ - 1, f(x) = x² + 3x - 5, ∑ᵢ₌₁ⁿ i = n(n+1)⁄2
      
      Fournis une réponse détaillée et pédagogique basée sur le contenu du document.
      Si c'est une épreuve, analyse les questions, propose des corrections ou explications.
      
      Réponds de manière claire et structurée avec un formatage mathématique Unicode approprié.
      `;
      
      parts = [prompt];
    }
    
    // Generate content with retry logic
    const result = await retryWithBackoff(async () => {
      return await model.generateContent(parts);
    }, 3, 1000); // 3 retries, 1s base delay
    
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
  processDocumentWithMath
};
