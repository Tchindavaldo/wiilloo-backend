const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
if (process.env.NODE_ENV === "production") {
  require("dotenv").config({ path: ".env.prod" });
} else {
  require("dotenv").config({ path: ".env.dev" });
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testModels() {
  const modelsToTest = [
    'gemini-1.5-pro',
    'gemini-1.5-flash',
    'gemini-pro',
    'gemini-1.0-pro',
    'models/gemini-1.5-pro',
    'models/gemini-1.5-flash',
    'models/gemini-pro'
  ];

  console.log('🔍 Testing different model names...');
  console.log('API Key configured:', !!process.env.GEMINI_API_KEY);
  
  for (const modelName of modelsToTest) {
    try {
      console.log(`\n🧪 Testing model: ${modelName}`);
      
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Hello, respond with 'Working!'");
      const response = await result.response;
      
      console.log(`✅ SUCCESS with ${modelName}`);
      console.log('Response:', response.text());
      
      // If we found a working model, stop here
      break;
      
    } catch (error) {
      console.log(`❌ FAILED with ${modelName}: ${error.message}`);
    }
  }
}

testModels();
