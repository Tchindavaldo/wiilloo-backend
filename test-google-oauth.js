const https = require('https');

console.log('🔍 Test de connexion à Google OAuth...\n');

const options = {
  hostname: 'oauth2.googleapis.com',
  port: 443,
  path: '/token',
  method: 'GET',
  timeout: 5000
};

const req = https.request(options, (res) => {
  console.log('✅ Connexion réussie !');
  console.log('Status:', res.statusCode);
  console.log('Headers:', res.headers);
});

req.on('error', (error) => {
  console.error('❌ Erreur de connexion:', error.message);
  console.error('Code:', error.code);
});

req.on('timeout', () => {
  console.error('❌ TIMEOUT - Impossible de joindre oauth2.googleapis.com');
  req.destroy();
});

req.end();
