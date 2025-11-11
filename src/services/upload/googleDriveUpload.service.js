const { google } = require("googleapis");
const fs = require("fs").promises;
const { patchHttpsForIPv4, getGoogleApiConfig } = require("../../config/google-auth-config");
require("dotenv").config();

// Patcher HTTPS pour forcer IPv4 et augmenter timeout
patchHttpsForIPv4();

/**
 * Service pour uploader des fichiers vers Google Drive
 * Architecture: API/WIILLOO/IMAGE/school_name/epreuve_id/exercice ou /correction/correction_id
 */
class GoogleDriveUploadService {
  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_DRIVE_CLIENT_ID,
      process.env.GOOGLE_DRIVE_CLIENT_SECRET,
      "urn:ietf:wg:oauth:2.0:oob"
    );

    this.oauth2Client.setCredentials({
      refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
    });

    // Configuration avec timeout augmenté pour connexion lente
    const apiConfig = getGoogleApiConfig();
    this.drive = google.drive({ 
      version: "v3", 
      auth: this.oauth2Client,
      ...apiConfig
    });
    this.rootFolderId =
      process.env.GOOGLE_DRIVE_FOLDER_ID || "1AY8yJ2C0w3nMsn2-LV455lnXHdJeSbwJ";
  }

  /**
   * Créer ou récupérer un dossier
   * @param {string} folderName - Nom du dossier
   * @param {string} parentFolderId - ID du dossier parent
   * @returns {Promise<string>} - ID du dossier
   */
  async createOrGetFolder(folderName, parentFolderId) {
    try {
      const existingFolder = await this.drive.files.list({
        q: `name='${folderName}' and '${parentFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
        fields: "files(id, name)",
        spaces: "drive",
      });

      if (existingFolder.data.files.length > 0) {
        return existingFolder.data.files[0].id;
      }

      const folder = await this.drive.files.create({
        requestBody: {
          name: folderName,
          mimeType: "application/vnd.google-apps.folder",
          parents: [parentFolderId],
        },
        fields: "id, name",
      });

      console.log(`✅ Dossier créé: ${folderName}`);
      return folder.data.id;
    } catch (error) {
      console.error(`❌ Erreur création dossier ${folderName}:`, error.message);
      throw error;
    }
  }

  /**
   * Créer la hiérarchie pour les demandes de correction
   * API/WIILLOO/IMAGES/correction_request/date_request/user_id
   * @param {string} dateRequest - Date de la demande (format: YYYY-MM-DD_HH-mm)
   * @param {string} userId - ID de l'utilisateur
   * @returns {Promise<string>} - ID du dossier final
   */
  async createCorrectionRequestFolderHierarchy(dateRequest, userId) {
    try {
      console.log(`📁 Création hiérarchie demande de correction: ${dateRequest}/${userId}`);

      // 1. API (à la racine du Drive)
      const apiFolderId = await this.createOrGetFolder("API", this.rootFolderId);

      // 2. WIILLOO
      const wiillooFolderId = await this.createOrGetFolder("WIILLOO", apiFolderId);

      // 3. IMAGES
      const imagesFolderId = await this.createOrGetFolder("IMAGES", wiillooFolderId);

      // 4. correction_request
      const correctionRequestFolderId = await this.createOrGetFolder(
        "correction_request",
        imagesFolderId
      );

      // 5. date_request
      const dateRequestFolderId = await this.createOrGetFolder(
        dateRequest,
        correctionRequestFolderId
      );

      // 6. user_id
      const userFolderId = await this.createOrGetFolder(
        userId,
        dateRequestFolderId
      );

      console.log(`✅ Hiérarchie: API/WIILLOO/IMAGES/correction_request/${dateRequest}/${userId}`);
      return userFolderId;
    } catch (error) {
      console.error("❌ Erreur création hiérarchie demande:", error.message);
      throw error;
    }
  }

  /**
   * Créer la hiérarchie complète
   * API/WIILLOO/IMAGE/school_name/epreuve_id/exercice ou /correction/correction_id
   * @param {string} schoolName - Nom de l'école
   * @param {string} epreuveId - ID de l'épreuve
   * @param {string} folderType - 'exercice' ou 'correction'
   * @param {string} correctionId - ID de la correction (optionnel, seulement pour corrections)
   * @returns {Promise<string>} - ID du dossier final
   */
  async createFolderHierarchy(
    schoolName,
    epreuveId,
    folderType,
    correctionId = null
  ) {
    try {
      console.log(
        `📁 Création hiérarchie: ${schoolName}/${epreuveId}/${folderType}${
          correctionId ? "/" + correctionId : ""
        }`
      );

      // 1. API
      const apiFolderId = await this.createOrGetFolder(
        "API",
        this.rootFolderId
      );

      // 2. WIILLOO
      const wiillooFolderId = await this.createOrGetFolder(
        "WIILLOO",
        apiFolderId
      );

      // 3. IMAGE
      const imageFolderId = await this.createOrGetFolder(
        "IMAGE",
        wiillooFolderId
      );

      // 4. school_name
      const schoolFolderId = await this.createOrGetFolder(
        schoolName,
        imageFolderId
      );

      // 5. epreuve_id
      const epreuveFolderId = await this.createOrGetFolder(
        epreuveId,
        schoolFolderId
      );

      // 6. exercice ou correction
      const typeFolderId = await this.createOrGetFolder(
        folderType,
        epreuveFolderId
      );

      // 7. Si correction, créer sous-dossier correction_id
      if (folderType === "correction" && correctionId) {
        const correctionFolderId = await this.createOrGetFolder(
          correctionId,
          typeFolderId
        );
        console.log(
          `✅ Hiérarchie: API/WIILLOO/IMAGE/${schoolName}/${epreuveId}/correction/${correctionId}`
        );
        return correctionFolderId;
      }

      console.log(
        `✅ Hiérarchie: API/WIILLOO/IMAGE/${schoolName}/${epreuveId}/${folderType}`
      );
      return typeFolderId;
    } catch (error) {
      console.error("❌ Erreur création hiérarchie:", error.message);
      throw error;
    }
  }

  /**
   * Uploader un fichier vers Google Drive
   * @param {string} filePath - Chemin du fichier local
   * @param {string} fileName - Nom du fichier
   * @param {string} schoolName - Nom de l'école
   * @param {string} epreuveId - ID de l'épreuve
   * @param {string} folderType - 'exercice' ou 'correction'
   * @param {string} correctionId - ID de la correction (optionnel)
   * @param {string} mimeType - Type MIME du fichier
   * @returns {Promise<Object>} - Informations du fichier uploadé
   */
  async uploadFile(
    filePath,
    fileName,
    schoolName,
    epreuveId,
    folderType,
    correctionId = null,
    mimeType = "application/pdf"
  ) {
    try {
      console.log(
        `📤 Upload: ${fileName} vers ${folderType}${
          correctionId ? "/" + correctionId : ""
        }`
      );

      // Créer la hiérarchie de dossiers
      const targetFolderId = await this.createFolderHierarchy(
        schoolName,
        epreuveId,
        folderType,
        correctionId
      );

      // Lire le fichier
      const fileBuffer = await fs.readFile(filePath);

      // Métadonnées du fichier
      const fileMetadata = {
        name: fileName,
        parents: [targetFolderId],
      };

      const media = {
        mimeType: mimeType,
        body: require("stream").Readable.from(fileBuffer),
      };

      // Upload du fichier
      const file = await this.drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields:
          "id, name, webViewLink, webContentLink, size, mimeType, createdTime",
      });

      console.log(
        `✅ Fichier uploadé: ${file.data.name} (ID: ${file.data.id})`
      );
      console.log('🔍 Données retournées par Google Drive API:', {
        id: file.data.id,
        name: file.data.name,
        webViewLink: file.data.webViewLink,
        webContentLink: file.data.webContentLink,
        size: file.data.size,
        mimeType: file.data.mimeType
      });

      // Rendre le fichier accessible publiquement
      await this.drive.permissions.create({
        fileId: file.data.id,
        requestBody: {
          role: "reader",
          type: "anyone",
        },
      });

      // Construire les URLs manuellement si elles ne sont pas fournies
      const fileId = file.data.id;
      const fileUrl = file.data.webViewLink || `https://drive.google.com/file/d/${fileId}/view`;
      const downloadUrl = file.data.webContentLink || `https://drive.google.com/uc?export=download&id=${fileId}`;
      
      console.log('✅ URLs finales:', { fileUrl, downloadUrl });

      return {
        success: true,
        fileId: fileId,
        fileName: file.data.name,
        fileUrl: fileUrl,
        downloadUrl: downloadUrl,
        size: file.data.size,
        mimeType: file.data.mimeType,
        createdTime: file.data.createdTime,
      };
    } catch (error) {
      console.error("❌ Erreur upload:", error.message);
      throw error;
    }
  }

  /**
   * Uploader un fichier depuis un buffer (base64)
   * @param {Buffer} buffer - Buffer du fichier
   * @param {string} fileName - Nom du fichier
   * @param {string} schoolName - Nom de l'école
   * @param {string} epreuveId - ID de l'épreuve
   * @param {string} folderType - 'exercice' ou 'correction'
   * @param {string} correctionId - ID de la correction (optionnel)
   * @param {string} mimeType - Type MIME du fichier
   * @returns {Promise<Object>} - Informations du fichier uploadé
   */
  async uploadFileFromBuffer(
    buffer,
    fileName,
    schoolName,
    epreuveId,
    folderType,
    correctionId = null,
    mimeType = "application/pdf"
  ) {
    try {
      console.log(`📤 Upload buffer: ${fileName}`);

      const targetFolderId = await this.createFolderHierarchy(
        schoolName,
        epreuveId,
        folderType,
        correctionId
      );

      const fileMetadata = {
        name: fileName,
        parents: [targetFolderId],
      };

      const media = {
        mimeType: mimeType,
        body: require("stream").Readable.from(buffer),
      };

      const file = await this.drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields:
          "id, name, webViewLink, webContentLink, size, mimeType, createdTime",
      });

      await this.drive.permissions.create({
        fileId: file.data.id,
        requestBody: {
          role: "reader",
          type: "anyone",
        },
      });

      return {
        success: true,
        fileId: file.data.id,
        fileName: file.data.name,
        fileUrl: file.data.webViewLink,
        downloadUrl: file.data.webContentLink,
        size: file.data.size,
        mimeType: file.data.mimeType,
        createdTime: file.data.createdTime,
      };
    } catch (error) {
      console.error("❌ Erreur upload buffer:", error.message);
      throw error;
    }
  }

  /**
   * Uploader un fichier pour une demande de correction
   * @param {string} filePath - Chemin du fichier local
   * @param {string} fileName - Nom du fichier
   * @param {string} dateRequest - Date de la demande (format: YYYY-MM-DD_HH-mm)
   * @param {string} userId - ID de l'utilisateur
   * @param {string} mimeType - Type MIME du fichier
   * @returns {Promise<Object>} - Informations du fichier uploadé
   */
  async uploadCorrectionRequestFile(filePath, fileName, dateRequest, userId, mimeType = "application/pdf") {
    try {
      console.log(`📤 Upload demande de correction: ${fileName} pour ${dateRequest}/${userId}`);

      // Créer la hiérarchie de dossiers
      const targetFolderId = await this.createCorrectionRequestFolderHierarchy(dateRequest, userId);

      // Lire le fichier
      const fileBuffer = await fs.readFile(filePath);

      // Métadonnées du fichier
      const fileMetadata = {
        name: fileName,
        parents: [targetFolderId],
      };

      const media = {
        mimeType: mimeType,
        body: require("stream").Readable.from(fileBuffer),
      };

      // Upload du fichier
      const file = await this.drive.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: "id, name, webViewLink, webContentLink, size, mimeType, createdTime",
      });

      // Rendre le fichier public
      await this.drive.permissions.create({
        fileId: file.data.id,
        requestBody: {
          role: "reader",
          type: "anyone",
        },
      });

      console.log(`✅ Fichier uploadé: ${file.data.name} (ID: ${file.data.id})`);

      const fileUrl = `https://drive.google.com/file/d/${file.data.id}/view`;
      const downloadUrl = `https://drive.google.com/uc?export=download&id=${file.data.id}`;

      return {
        success: true,
        fileId: file.data.id,
        fileName: file.data.name,
        fileUrl: fileUrl,
        downloadUrl: downloadUrl,
        size: file.data.size,
        mimeType: file.data.mimeType,
        createdTime: file.data.createdTime,
      };
    } catch (error) {
      console.error("❌ Erreur upload demande de correction:", error.message);
      throw error;
    }
  }

  /**
   * Supprimer un fichier de Google Drive
   * @param {string} fileId - ID du fichier à supprimer
   * @returns {Promise<boolean>} - Succès de l'opération
   */
  async deleteFile(fileId) {
    try {
      console.log(`🗑️  Suppression du fichier: ${fileId}`);
      await this.drive.files.delete({
        fileId: fileId,
      });
      console.log(`✅ Fichier supprimé`);
      return true;
    } catch (error) {
      console.error("❌ Erreur suppression:", error.message);
      throw error;
    }
  }

  /**
   * Télécharger un fichier depuis Google Drive
   * @param {string} fileId - ID du fichier à télécharger
   * @returns {Promise<Object>} - Stream et métadonnées du fichier
   */
  async downloadFile(fileId) {
    try {
      console.log(`📥 Téléchargement du fichier: ${fileId}`);

      const fileMetadata = await this.drive.files.get({
        fileId: fileId,
        fields: "id, name, mimeType, size",
      });

      const fileStream = await this.drive.files.get(
        {
          fileId: fileId,
          alt: "media",
        },
        {
          responseType: "stream",
        }
      );

      return {
        data: fileStream.data,
        fileName: fileMetadata.data.name,
        mimeType: fileMetadata.data.mimeType,
        size: fileMetadata.data.size,
      };
    } catch (error) {
      console.error("❌ Erreur téléchargement:", error.message);
      throw error;
    }
  }
}

// Exporter une instance singleton
module.exports = new GoogleDriveUploadService();
