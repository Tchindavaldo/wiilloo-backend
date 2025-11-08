const { getGeminiVisionModel } = require('./gemini.config');
const fs = require('fs');

/**
 * Extract text from image using Gemini Vision API
 * @param {string} imagePath - Path to the image file
 * @param {string} mimeType - MIME type of the image
 * @returns {Promise<Object>} - Extracted text and confidence
 */
const extractTextFromImage = async (imagePath, mimeType) => {
  try {
    const model = getGeminiVisionModel();
    
    // Read the image file
    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString('base64');
    
    // Prepare the image part for Gemini
    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: mimeType
      }
    };
    
    // Prompt for OCR
    const prompt = `
    Analyse cette image d'épreuve scolaire et extrait tout le texte visible.
    Retourne le texte dans un format structuré et lisible.
    
    IMPORTANT - Règles de formatage :
    - N'utilise JAMAIS de LaTeX ou de symboles mathématiques complexes comme $, \\, {}, etc.
    - Utilise uniquement du texte simple et lisible
    - Pour les indices, écris u_0, u_1, u_n au lieu de $u_0$, $u_1$, $u_n$
    - Pour les exposants, écris 2^n au lieu de $2^n$
    - Pour les fractions, écris (a+b)/2 au lieu de \\frac{a+b}{2}
    - Utilise des caractères simples : ≠, ≈, ×, ÷, ≤, ≥
    
    Si c'est une épreuve d'examen, identifie:
    - Le titre/sujet
    - Les questions
    - Les instructions
    - Toute autre information pertinente
    
    Format de réponse souhaité:
    - Texte brut extrait avec formatage simple
    - Structure organisée si possible
    `;
    
    // Generate content
    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const extractedText = response.text();
    
    return {
      success: true,
      extractedText,
      confidence: 'high', // Gemini doesn't provide confidence scores, but we can assume high quality
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error extracting text from image:', error);
    throw new Error(`OCR failed: ${error.message}`);
  }
};

module.exports = {
  extractTextFromImage
};
