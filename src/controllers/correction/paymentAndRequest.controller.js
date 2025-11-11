const paymentService = require("../../services/correction/payment.service");
const correctionRequestService = require("../../services/correction/correctionRequest.service");
const socket = require("../../../socket");
const uploadService = require("../../services/upload/googleDriveUpload.service");

/**
 * Contrôleur combiné pour traiter le paiement ET créer la demande de correction
 * Flow complet avec Socket.IO pour les notifications temps réel
 *
 * FLOW POUR MOBILE MONEY (OM/MOMO):
 * 1. Client envoie la requête avec toutes les données
 * 2. Backend initialise le paiement
 * 3. Après 3s -> Socket.IO: payment_initialized
 * 4. Après 5s supplémentaires (8s total) -> Socket.IO: payment_validated
 * 5. Après 3s supplémentaires (11s total) -> Socket.IO: request_creation_started
 * 6. Après 3s supplémentaires (14s total) -> Socket.IO: request_created
 *
 * FLOW POUR CARTE BANCAIRE:
 * 1. Client envoie la requête avec toutes les données
 * 2. Backend traite le paiement (2s)
 * 3. Après 3s -> Socket.IO: payment_completed
 * 4. Après 3s supplémentaires (6s total) -> Socket.IO: request_creation_started
 * 5. Après 3s supplémentaires (9s total) -> Socket.IO: request_created
 */
module.exports = async (req, res) => {
  try {
    const {
      // Données de la demande
      title,
      description,
      dueDate,
      priority,
      quality,
      files,
      userId,

      // Données de paiement
      paymentMethod, // 'credit-card', 'mobile-money', 'orange-money'
      phoneNumber,
      cardNumber,
      cardHolder,
      expiryDate,
      cvv,
      amount,
    } = req.body;

    console.log("🚀 Traitement paiement + demande de correction:", {
      paymentMethod,
      title,
      userId,
      quality,
      filesCount: files?.length || 0,
    });

    // Log détaillé des fichiers reçus
    if (files && files.length > 0) {
      console.log("📎 Fichiers reçus:");
      files.forEach((file, index) => {
        console.log(
          `  ${index + 1}. ${file.name || "Sans nom"} (${
            file.mimeType || "Type inconnu"
          })`
        );
        console.log(
          `     - Taille data: ${file.data ? file.data.length : 0} caractères`
        );
        console.log(`     - A buffer: ${!!file.buffer}`);
        console.log(`     - A path: ${!!file.path}`);
      });
    } else {
      console.log("⚠️  Aucun fichier reçu dans la requête");
    }

    // Validation détaillée
    const missingFields = [];
    if (!paymentMethod) missingFields.push("paymentMethod");
    if (!userId) missingFields.push("userId");
    if (!title) missingFields.push("title");

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Données obligatoires manquantes: ${missingFields.join(", ")}`,
        missingFields,
      });
    }

    // Les fichiers peuvent être vides initialement (seront uploadés après paiement)

    // Retourner immédiatement la réponse au client
    res.status(202).json({
      success: true,
      message: "Traitement en cours",
      status: "processing",
    });

    // === TRAITEMENT ASYNCHRONE ===

    let transactionId;
    let paymentResult;

    // === ÉTAPE 1: TRAITEMENT DU PAIEMENT ===

    if (paymentMethod === "credit-card") {
      // ============ PAIEMENT PAR CARTE ============
      console.log("💳 Traitement paiement carte...");

      // Traiter le paiement par carte (2s de traitement)
      paymentResult = await paymentService.processCardPayment({
        cardNumber,
        cardHolder,
        expiryDate,
        cvv,
        amount,
        userId,
      });

      if (!paymentResult.success) {
        socket.emitToUser(userId, "payment_failed", {
          message: paymentResult.message || "Échec du paiement",
          status: "failed",
        });
        return;
      }

      transactionId = paymentResult.transactionId;

      // Enregistrer la transaction
      await paymentService.savePaymentTransaction({
        transactionId,
        userId,
        amount,
        paymentType: "card",
        paymentMethod: "credit-card",
        status: "completed",
      });

      // Récupérer les durées depuis les variables d'environnement
      const paymentDisplayDuration = parseInt(
        process.env.PAYMENT_SUCCESS_DISPLAY_DURATION_MS || "2000"
      );
      console.log(
        `⏱️  Durée d'affichage paiement validé: ${paymentDisplayDuration}ms`
      );

      // Socket.IO: Paiement effectué (après 3s)
      setTimeout(() => {
        socket.emitToUser(userId, "payment_completed", {
          transactionId,
          status: "completed",
          message: "Paiement par carte effectué avec succès",
        });
        console.log("✅ Socket.IO: payment_completed envoyé");
      }, 3000);

      // === ÉTAPE 2: CRÉATION DE LA DEMANDE (après paiement carte) ===

      // Attendre que le message de paiement soit affiché, puis émettre création lancée
      const creationStartDelay = 3000 + paymentDisplayDuration;
      console.log(
        `⏱️  Délai avant création: ${creationStartDelay}ms (3000ms paiement + ${paymentDisplayDuration}ms affichage)`
      );

      setTimeout(() => {
        console.log(
          `🚀 Lancement de la création après ${creationStartDelay}ms`
        );
        socket.emitToUser(userId, "request_creation_started", {
          message: "Création de la demande en cours...",
          status: "processing",
        });
        console.log("✅ Socket.IO: request_creation_started envoyé");

        // Lancer la création immédiatement après avoir émis l'événement
        createRequest(userId, transactionId, {
          title,
          description,
          dueDate,
          priority,
          quality,
          files,
          paymentMethod,
          paymentType: "card",
          amount,
        });
      }, creationStartDelay);
    } else if (
      paymentMethod === "mobile-money" ||
      paymentMethod === "orange-money"
    ) {
      // ============ PAIEMENT MOBILE (OM/MOMO) ============
      console.log("📱 Traitement paiement mobile...");

      // Validation du numéro de téléphone
      if (!phoneNumber) {
        socket.emitToUser(userId, "payment_failed", {
          message: "Numéro de téléphone requis pour le paiement mobile",
          status: "failed",
        });
        return;
      }

      // Initialiser le paiement mobile
      paymentResult = await paymentService.initializeMobilePayment({
        paymentType: paymentMethod,
        phoneNumber,
        amount,
        userId,
      });

      if (!paymentResult.success) {
        socket.emitToUser(userId, "payment_failed", {
          message:
            paymentResult.message || "Échec de l'initialisation du paiement",
          status: "failed",
        });
        return;
      }

      transactionId = paymentResult.transactionId;

      // Récupérer les durées depuis les variables d'environnement
      const paymentDisplayDuration = parseInt(
        process.env.PAYMENT_SUCCESS_DISPLAY_DURATION_MS || "2000"
      );
      console.log(
        `⏱️  Durée d'affichage paiement validé: ${paymentDisplayDuration}ms`
      );

      // Enregistrer la transaction (statut pending)
      await paymentService.savePaymentTransaction({
        transactionId,
        userId,
        amount,
        paymentType: paymentMethod,
        paymentMethod,
        phoneNumber,
        status: "pending",
      });

      // Socket.IO: Paiement initialisé (après 3s)
      setTimeout(() => {
        socket.emitToUser(userId, "payment_initialized", {
          transactionId,
          status: "pending",
          message:
            "Paiement initialisé. Veuillez confirmer sur votre téléphone.",
          ussdCode: "*150#",
        });
        console.log("✅ Socket.IO: payment_initialized envoyé");
      }, 3000);

      // Socket.IO: Transaction validée (après 8s total)
      setTimeout(async () => {
        // Vérifier le statut du paiement
        const statusResult = await paymentService.checkMobilePaymentStatus(
          transactionId
        );

        socket.emitToUser(userId, "payment_validated", {
          transactionId,
          status: statusResult.status,
          message: "Transaction validée avec succès",
        });
        console.log("✅ Socket.IO: payment_validated envoyé");

        // Mettre à jour le statut de la transaction
        await paymentService.savePaymentTransaction({
          transactionId,
          userId,
          amount,
          paymentType: paymentMethod,
          paymentMethod,
          phoneNumber,
          status: "completed",
        });
      }, 8000);

      // === ÉTAPE 2: CRÉATION DE LA DEMANDE (après paiement mobile) ===

      // Attendre que le message de paiement soit affiché, puis émettre création lancée
      const creationStartDelay = 8000 + paymentDisplayDuration;
      console.log(
        `⏱️  Délai avant création: ${creationStartDelay}ms (8000ms paiement + ${paymentDisplayDuration}ms affichage)`
      );

      setTimeout(() => {
        console.log(
          `🚀 Lancement de la création après ${creationStartDelay}ms`
        );
        socket.emitToUser(userId, "request_creation_started", {
          message: "Création de la demande en cours...",
          status: "processing",
        });
        console.log("✅ Socket.IO: request_creation_started envoyé");

        // Lancer la création immédiatement après avoir émis l'événement
        createRequest(userId, transactionId, {
          title,
          description,
          dueDate,
          priority,
          quality,
          files,
          paymentMethod,
          paymentType: paymentMethod,
          phoneNumber,
          amount,
        });
      }, creationStartDelay);
    } else {
      socket.emitToUser(userId, "payment_failed", {
        message: "Méthode de paiement non supportée",
        status: "failed",
      });
    }
  } catch (error) {
    console.error("❌ Erreur dans paymentAndRequest controller:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Erreur serveur lors du traitement",
        error: error.message,
      });
    }
  }
};

/**
 * Fonction helper pour créer la demande de correction
 */
async function createRequest(userId, transactionId, requestData) {
  try {
    console.log("📦 === DÉBUT createRequest ===");
    console.log("📋 Données reçues:", {
      userId,
      transactionId,
      title: requestData.title,
      filesCount: requestData.files?.length || 0,
    });

    // Attendre la durée minimale configurée pour voir le loader au frontend
    const minDuration = parseInt(
      process.env.REQUEST_CREATION_MIN_DURATION_MS || "0"
    );
    if (minDuration > 0) {
      console.log(
        `⏱️  Attente de ${minDuration}ms avant création (pour voir le loader)...`
      );
      await new Promise((resolve) => setTimeout(resolve, minDuration));
      console.log(`✅ Attente de ${minDuration}ms terminée`);
    }

    // Upload des fichiers si présents
    let uploadedFiles = [];
    if (requestData.files && requestData.files.length > 0) {
      console.log(
        `📤 Upload de ${requestData.files.length} fichier(s) vers Google Drive...`
      );

      try {
        // Créer un timestamp pour le dossier (format: YYYY-MM-DD seulement)
        const now = new Date();
        const dateRequest = `${now.getFullYear()}-${String(
          now.getMonth() + 1
        ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        for (let i = 0; i < requestData.files.length; i++) {
          const file = requestData.files[i];
          console.log(
            `📤 Upload du fichier ${i + 1}/${requestData.files.length}: ${
              file.name
            }`
          );

          try {
            // Créer un buffer à partir des données base64 si nécessaire
            let fileBuffer;
            if (file.data) {
              // Si les données sont en base64
              const base64Data = file.data.replace(/^data:.*?;base64,/, "");
              fileBuffer = Buffer.from(base64Data, "base64");
            } else if (file.buffer) {
              fileBuffer = Buffer.from(file.buffer);
            } else if (file.path) {
              // Si c'est un chemin local (mode dev)
              const fs = require("fs").promises;
              fileBuffer = await fs.readFile(file.path);
            } else {
              console.log(`⚠️  Fichier ${file.name} ignoré - pas de données`);
              continue;
            }

            // Utiliser la méthode uploadFileFromBuffer existante
            // Paramètres: buffer, fileName, schoolName, epreuveId, folderType, correctionId, mimeType
            const uploadResult = await uploadService.uploadFileFromBuffer(
              fileBuffer,
              file.name,
              "correction_requests", // schoolName utilisé comme catégorie
              dateRequest, // epreuveId utilisé comme date de demande
              userId, // folderType utilisé comme userId
              null, // pas de correctionId
              file.mimeType || "application/octet-stream"
            );

            if (uploadResult && uploadResult.success) {
              // Construire la hiérarchie complète
              const hierarchy = `API/WIILLOO/IMAGE/correction_requests/${dateRequest}/${userId}`;
              
              uploadedFiles.push({
                name: file.name || uploadResult.fileName,
                driveId: uploadResult.fileId,
                webViewLink: uploadResult.fileUrl,
                webContentLink: uploadResult.downloadUrl,
                mimeType: uploadResult.mimeType,
                size: uploadResult.size,
                hierarchy: hierarchy, // Hiérarchie complète du dossier
                uploadedAt:
                  uploadResult.createdTime || new Date().toISOString(),
              });
              console.log(
                `✅ Fichier ${file.name} uploadé avec succès - ID: ${uploadResult.fileId}`
              );
              console.log(`📁 Hiérarchie: ${hierarchy}`);
            }
          } catch (uploadError) {
            console.error(
              `❌ Erreur upload fichier ${file.name}:`,
              uploadError.message
            );
            // Continuer avec les autres fichiers même si un échoue
          }
        }

        console.log(
          `✅ ${uploadedFiles.length}/${requestData.files.length} fichier(s) uploadé(s) avec succès`
        );
      } catch (error) {
        console.error("❌ Erreur lors de l'upload des fichiers:", error);
      }
    } else {
      console.log("ℹ️  Aucun fichier à uploader");
    }

    // Mettre à jour les fichiers avec les liens uploadés
    requestData.files = uploadedFiles;

    console.log("💾 Création de la demande dans Firebase...");
    const result = await correctionRequestService.createCorrectionRequest({
      ...requestData,
      userId,
      transactionId,
    });

    if (result.success) {
      console.log("✅ Demande créée avec succès, ID:", result.requestId);
      // Socket.IO: Création effectuée
      socket.emitToUser(userId, "request_created", {
        message: "Demande de correction créée avec succès",
        status: "completed",
        data: result.data,
        requestId: result.requestId,
      });
      console.log("✅ Socket.IO: request_created envoyé");
      console.log("📦 === FIN createRequest ===");

      // Émettre aussi à tous les admins
      socket.emitToAll("new_correction_request", {
        message: "Nouvelle demande de correction reçue",
        data: result.data,
      });
    } else {
      // Socket.IO: Erreur de création
      socket.emitToUser(userId, "request_creation_failed", {
        message: result.message || "Erreur lors de la création de la demande",
        status: "failed",
      });
      console.log("❌ Socket.IO: request_creation_failed envoyé");
    }
  } catch (error) {
    console.error("❌ Erreur création demande:", error);
    socket.emitToUser(userId, "request_creation_failed", {
      message: "Erreur lors de la création de la demande",
      status: "failed",
      error: error.message,
    });
  }
}
