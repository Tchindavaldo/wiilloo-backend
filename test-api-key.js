const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
if (process.env.NODE_ENV === "production") {
  require("dotenv").config({ path: ".env.prod" });
} else {
  require("dotenv").config({ path: ".env.dev" });
}

async function testApiKey() {
  console.log('🔑 Testing Gemini API Key...');
  
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.log('❌ No API key found in environment variables');
    console.log('Please add GEMINI_API_KEY to your .env.dev file');
    return;
  }
  
  console.log('✅ API Key found:', apiKey.substring(0, 10) + '...' + apiKey.substring(apiKey.length - 4));
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Try the most basic model name
    console.log('\n🧪 Testing with basic model name...');
    
    const model = genAI.getGenerativeModel({ 
      model: "gemini-pro",
      generationConfig: {
        temperature: 0.7,
      }
    });
    
    const prompt = "Say hello in French";
    console.log('Sending prompt:', prompt);
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ SUCCESS!');
    console.log('Response:', text);
    
  } catch (error) {
    console.log('❌ API Error:', error.message);
    
    if (error.message.includes('API_KEY_INVALID')) {
      console.log('\n💡 Solution: Your API key is invalid. Get a new one from Google AI Studio.');
    } else if (error.message.includes('404')) {
      console.log('\n💡 Solution: Model not found. This might be a regional restriction.');
      console.log('Try creating a new API key or check if Gemini is available in your region.');
    } else if (error.message.includes('403')) {
      console.log('\n💡 Solution: Access denied. Check your API key permissions.');
    }
  }
}

testApiKey();
