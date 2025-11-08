const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
if (process.env.NODE_ENV === "production") {
  require("dotenv").config({ path: ".env.prod" });
} else {
  require("dotenv").config({ path: ".env.dev" });
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
  try {
    console.log('🔍 Listing available Gemini models...');
    console.log('API Key configured:', !!process.env.GEMINI_API_KEY);
    
    const models = await genAI.listModels();
    
    console.log('\n📋 Available models:');
    models.forEach((model, index) => {
      console.log(`${index + 1}. ${model.name}`);
      console.log(`   - Display Name: ${model.displayName}`);
      console.log(`   - Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
      console.log('');
    });
    
    // Test with the first available model
    if (models.length > 0) {
      const firstModel = models[0];
      console.log(`🧪 Testing with model: ${firstModel.name}`);
      
      const model = genAI.getGenerativeModel({ model: firstModel.name });
      const result = await model.generateContent("Hello, can you respond?");
      const response = await result.response;
      
      console.log('✅ Test successful!');
      console.log('Response:', response.text());
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

listModels();
