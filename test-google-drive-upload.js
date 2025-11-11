const { google } = require("googleapis");
const fs = require("fs");
const path = require("path");
const https = require("https");
const dns = require("dns");
require("dotenv").config({ path: '.env.dev' });

// Forcer IPv4 pour éviter les problèmes de timeout
dns.setDefaultResultOrder('ipv4first');

// Créer un agent HTTPS personnalisé avec IPv4 forcé
const httpsAgent = new https.Agent({
  family: 4, // Forcer IPv4
  keepAlive: true,
  timeout: 120000
});

console.log('🔍 Test d\'upload vers Google Drive\n');

// Vérifier les variables d'environnement
console.log('📋 Configuration:');
console.log('CLIENT_ID:', process.env.GOOGLE_DRIVE_CLIENT_ID ? '✅ Présent' : '❌ Manquant');
console.log('CLIENT_SECRET:', process.env.GOOGLE_DRIVE_CLIENT_SECRET ? '✅ Présent' : '❌ Manquant');
console.log('REFRESH_TOKEN:', process.env.GOOGLE_DRIVE_REFRESH_TOKEN ? '✅ Présent' : '❌ Manquant');
console.log('FOLDER_ID:', process.env.GOOGLE_DRIVE_FOLDER_ID || 'Utilise le défaut');
console.log('');

// Créer un fichier de test
const testFilePath = path.join(__dirname, 'test-upload.txt');
fs.writeFileSync(testFilePath, 'Test upload from Wiilloo Backend - ' + new Date().toISOString());
console.log('✅ Fichier de test créé:', testFilePath);
console.log('');

// Configuration OAuth2
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_DRIVE_CLIENT_ID,
  process.env.GOOGLE_DRIVE_CLIENT_SECRET,
  "urn:ietf:wg:oauth:2.0:oob"
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
});

// Configuration Google Drive avec agent HTTPS et timeout augmenté
const drive = google.drive({ 
  version: "v3", 
  auth: oauth2Client,
  timeout: 120000,
  retry: true,
  retryConfig: {
    retry: 3,
    retryDelay: 2000,
    statusCodesToRetry: [[100, 199], [429, 429], [500, 599]],
    httpMethodsToRetry: ['GET', 'PUT', 'POST', 'DELETE', 'PATCH']
  },
  // Forcer l'utilisation de l'agent HTTPS avec IPv4
  httpsAgent: httpsAgent
});

const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID || "1AY8yJ2C0w3nMsn2-LV455lnXHdJeSbwJ";

async function testUpload() {
  try {
    console.log('🔄 Étape 1: Vérification de l\'accès au dossier racine...');
    
    // Vérifier l'accès au dossier
    const folderCheck = await drive.files.get({
      fileId: rootFolderId,
      fields: 'id, name, mimeType'
    });
    
    console.log('✅ Dossier racine accessible:', folderCheck.data.name);
    console.log('');
    
    console.log('🔄 Étape 2: Création d\'un dossier de test...');
    
    // Créer un dossier de test
    const testFolderName = 'TEST_UPLOAD_' + Date.now();
    const folderMetadata = {
      name: testFolderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [rootFolderId]
    };
    
    const folder = await drive.files.create({
      resource: folderMetadata,
      fields: 'id, name'
    });
    
    console.log('✅ Dossier de test créé:', folder.data.name);
    console.log('   ID:', folder.data.id);
    console.log('');
    
    console.log('🔄 Étape 3: Upload du fichier de test...');
    
    // Upload du fichier
    const fileMetadata = {
      name: 'test-upload.txt',
      parents: [folder.data.id]
    };
    
    const media = {
      mimeType: 'text/plain',
      body: fs.createReadStream(testFilePath)
    };
    
    const file = await drive.files.create({
      resource: fileMetadata,
      media: media,
      fields: 'id, name, webViewLink'
    });
    
    console.log('✅ Fichier uploadé avec succès !');
    console.log('   Nom:', file.data.name);
    console.log('   ID:', file.data.id);
    console.log('   Lien:', file.data.webViewLink);
    console.log('');
    
    console.log('🔄 Étape 4: Nettoyage (suppression du dossier de test)...');
    
    // Supprimer le dossier de test (et son contenu)
    await drive.files.delete({
      fileId: folder.data.id
    });
    
    console.log('✅ Dossier de test supprimé');
    console.log('');
    
    // Supprimer le fichier local
    fs.unlinkSync(testFilePath);
    console.log('✅ Fichier local supprimé');
    console.log('');
    
    console.log('🎉 TEST RÉUSSI ! L\'upload vers Google Drive fonctionne correctement.');
    
  } catch (error) {
    console.error('❌ ERREUR lors du test:');
    console.error('   Message:', error.message);
    console.error('   Code:', error.code);
    
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
    
    // Nettoyer le fichier local en cas d'erreur
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
      console.log('🧹 Fichier local nettoyé');
    }
    
    process.exit(1);
  }
}

// Lancer le test
testUpload();
