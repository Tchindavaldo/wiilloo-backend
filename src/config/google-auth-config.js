const https = require('https');
const http = require('http');

/**
 * Configuration globale pour forcer IPv4 et augmenter les timeouts
 * pour résoudre les problèmes de connexion à oauth2.googleapis.com
 */

// Créer des agents HTTP/HTTPS personnalisés avec IPv4 forcé
const httpsAgent = new https.Agent({
  family: 4, // Forcer IPv4
  keepAlive: true,
  keepAliveMsecs: 30000,
  timeout: 120000, // 120 secondes
  maxSockets: 50,
  maxFreeSockets: 10
});

const httpAgent = new http.Agent({
  family: 4,
  keepAlive: true,
  keepAliveMsecs: 30000,
  timeout: 120000,
  maxSockets: 50,
  maxFreeSockets: 10
});

/**
 * Patch la méthode request de https pour forcer IPv4
 */
function patchHttpsForIPv4() {
  const originalHttpsRequest = https.request;
  const originalHttpRequest = http.request;

  // Patch https.request
  https.request = function(url, options, callback) {
    // Gérer les différentes signatures de https.request
    if (typeof url === 'string' || url instanceof URL) {
      if (typeof options === 'function') {
        callback = options;
        options = {};
      }
      options = options || {};
    } else {
      // url est en fait options
      callback = options;
      options = url;
      url = null;
    }
    
    // Forcer IPv4 et augmenter timeout
    const patchedOptions = {
      ...options,
      family: 4,
      timeout: 120000,
      agent: httpsAgent
    };
    
    if (url) {
      return originalHttpsRequest.call(this, url, patchedOptions, callback);
    } else {
      return originalHttpsRequest.call(this, patchedOptions, callback);
    }
  };

  // Patch http.request
  http.request = function(url, options, callback) {
    if (typeof url === 'string' || url instanceof URL) {
      if (typeof options === 'function') {
        callback = options;
        options = {};
      }
      options = options || {};
    } else {
      callback = options;
      options = url;
      url = null;
    }
    
    const patchedOptions = {
      ...options,
      family: 4,
      timeout: 120000,
      agent: httpAgent
    };
    
    if (url) {
      return originalHttpRequest.call(this, url, patchedOptions, callback);
    } else {
      return originalHttpRequest.call(this, patchedOptions, callback);
    }
  };

  console.log('✅ HTTP/HTTPS patché pour forcer IPv4 avec timeout 120s');
}

/**
 * Configuration pour googleapis
 */
function getGoogleApiConfig() {
  return {
    timeout: 120000,
    retry: true,
    retryConfig: {
      retry: 3,
      retryDelay: 2000,
      statusCodesToRetry: [[100, 199], [429, 429], [500, 599]],
      httpMethodsToRetry: ['GET', 'PUT', 'POST', 'DELETE', 'PATCH']
    }
  };
}

module.exports = {
  httpsAgent,
  httpAgent,
  patchHttpsForIPv4,
  getGoogleApiConfig
};
