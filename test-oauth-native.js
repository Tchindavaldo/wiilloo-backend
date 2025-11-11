const https = require('https');
const querystring = require('querystring');
require("dotenv").config({ path: '.env.dev' });

console.log('🔍 Test OAuth avec Node.js natif (sans googleapis)\n');

const postData = querystring.stringify({
  client_id: process.env.GOOGLE_DRIVE_CLIENT_ID,
  client_secret: process.env.GOOGLE_DRIVE_CLIENT_SECRET,
  refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
  grant_type: 'refresh_token'
});

const options = {
  hostname: 'oauth2.googleapis.com',
  port: 443,
  path: '/token',
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(postData)
  },
  timeout: 30000 // 30 secondes
};

console.log('📡 Envoi de la requête OAuth...');
const startTime = Date.now();

const req = https.request(options, (res) => {
  const duration = Date.now() - startTime;
  console.log(`✅ Réponse reçue en ${duration}ms`);
  console.log('Status:', res.statusCode);
  
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      if (response.access_token) {
        console.log('\n🎉 SUCCESS ! Access token obtenu:');
        console.log('   Token:', response.access_token.substring(0, 50) + '...');
        console.log('   Expires in:', response.expires_in, 'secondes');
        console.log('\n✅ OAuth2 fonctionne correctement avec Node.js natif !');
      } else {
        console.log('\n❌ Erreur dans la réponse:', response);
      }
    } catch (e) {
      console.log('\n❌ Erreur parsing JSON:', e.message);
      console.log('Data:', data);
    }
  });
});

req.on('error', (error) => {
  const duration = Date.now() - startTime;
  console.error(`\n❌ Erreur après ${duration}ms:`, error.message);
  console.error('Code:', error.code);
});

req.on('timeout', () => {
  console.error('\n❌ TIMEOUT après 30 secondes');
  req.destroy();
});

req.write(postData);
req.end();
