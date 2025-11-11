/**
 * Script pour générer un nouveau refresh token Google Drive
 * Usage: node scripts/generate-google-token.js
 */

require('dotenv').config({ path: '.env.dev' });
const { google } = require('googleapis');
const readline = require('readline');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_DRIVE_CLIENT_ID,
  process.env.GOOGLE_DRIVE_CLIENT_SECRET,
  'http://localhost:3000/oauth2callback' // Redirect URI
);

// Scopes nécessaires
const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

// Générer l'URL d'autorisation
const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent' // Force le consentement pour obtenir un refresh token
});

console.log('\n🔐 Génération du Refresh Token Google Drive\n');
console.log('1️⃣  Ouvrez cette URL dans votre navigateur:\n');
console.log(authUrl);
console.log('\n2️⃣  Autorisez l\'application');
console.log('3️⃣  Copiez le code d\'autorisation de l\'URL de redirection\n');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Entrez le code d\'autorisation: ', async (code) => {
  try {
    const { tokens } = await oauth2Client.getToken(code);
    
    console.log('\n✅ Tokens générés avec succès!\n');
    console.log('📋 Ajoutez ces variables dans votre fichier .env.dev:\n');
    console.log(`GOOGLE_DRIVE_REFRESH_TOKEN=${tokens.refresh_token}`);
    console.log(`GOOGLE_DRIVE_ACCESS_TOKEN=${tokens.access_token}\n`);
    
    if (tokens.refresh_token) {
      console.log('✅ Refresh token obtenu!');
    } else {
      console.log('⚠️  Pas de refresh token. Réessayez en révoquant d\'abord l\'accès:');
      console.log('   https://myaccount.google.com/permissions');
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
  
  rl.close();
});
