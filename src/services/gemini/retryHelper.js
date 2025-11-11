/**
 * Retry helper for Gemini API calls with exponential backoff
 * Handles 503 Service Unavailable and rate limit errors
 */

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Execute a function with retry logic
 * @param {Function} fn - Async function to execute
 * @param {number} maxRetries - Maximum number of retries (default: 3)
 * @param {number} baseDelay - Base delay in ms (default: 1000)
 * @returns {Promise} - Result of the function
 */
async function retryWithBackoff(fn, maxRetries = 3, baseDelay = 1000) {
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // Check if error is retryable (503, 429, or network errors)
      const isRetryable = 
        error.message?.includes('503') ||
        error.message?.includes('Service Unavailable') ||
        error.message?.includes('overloaded') ||
        error.message?.includes('429') ||
        error.message?.includes('rate limit') ||
        error.message?.includes('UNAVAILABLE');
      
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      
      // Exponential backoff: 1s, 2s, 4s, 8s...
      const delay = baseDelay * Math.pow(2, attempt);
      const jitter = Math.random() * 500; // Add jitter to avoid thundering herd
      const totalDelay = delay + jitter;
      
      console.log(`⚠️  Gemini API error (attempt ${attempt + 1}/${maxRetries + 1}): ${error.message}`);
      console.log(`⏳ Retrying in ${Math.round(totalDelay)}ms...`);
      
      await sleep(totalDelay);
    }
  }
  
  throw lastError;
}

module.exports = {
  retryWithBackoff,
  sleep
};
