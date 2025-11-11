const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get the generative model
const getGeminiModel = (modelName = "gemini-2.5-flash") => {
  return genAI.getGenerativeModel({ model: modelName });
};

// Get the vision model for image processing (same model handles both text and vision)
const getGeminiVisionModel = () => {
  return genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
};

module.exports = {
  getGeminiModel,
  getGeminiVisionModel,
};
