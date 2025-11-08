const { google } = require('googleapis');
require('dotenv').config();

/**
 * Service pour télécharger un fichier depuis Google Drive
 * @param {string} fileId - ID du fichier à télécharger
 * @returns {Promise<Object>} - Stream et métadonnées du fichier
 */
module.exports = async function downloadFile(fileId) {
  try {
    // Initialiser l'authentification OAuth2
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_DRIVE_CLIENT_ID,
      process.env.GOOGLE_DRIVE_CLIENT_SECRET,
      'http://localhost'
    );

    oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN
    });

    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    console.log(`📥 Récupération des métadonnées du fichier: ${fileId}`);

    // Récupérer les métadonnées du fichier
    const fileMetadata = await drive.files.get({
      fileId: fileId,
      fields: 'id, name, mimeType, size',
    });

    console.log(`📥 Téléchargement du fichier: ${fileMetadata.data.name}`);

    // Télécharger le contenu du fichier
    const fileStream = await drive.files.get({
      fileId: fileId,
      alt: 'media',
    }, {
      responseType: 'stream',
    });

    console.log(`✅ Stream du fichier créé: ${fileMetadata.data.name}`);

    return {
      data: fileStream.data,
      fileName: fileMetadata.data.name,
      mimeType: fileMetadata.data.mimeType,
      size: fileMetadata.data.size,
    };
  } catch (error) {
    console.error('❌ Erreur lors du téléchargement du fichier:', error.message);
    throw error;
  }
};
