const { db, collections } = require("../../config/firebase.config");
const { admin } = require("../../config/firebase.config");

/**
 * Service pour créer une demande de correction
 * @param {Object} requestData - Données de la demande
 * @returns {Promise<Object>} - Résultat de la création
 */
exports.createCorrectionRequest = async (requestData) => {
  try {
    console.log("=== DÉBUT createCorrectionRequest ===");

    // Validation des données obligatoires
    if (!requestData.title || !requestData.userId) {
      return {
        success: false,
        message: "Données obligatoires manquantes: title, userId",
      };
    }

    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    // Préparer les données de la demande
    const newRequest = {
      title: requestData.title,
      description: requestData.description || "",
      dueDate: requestData.dueDate || null,
      priority: requestData.priority || "Medium", // Low, Medium, High
      quality: requestData.quality || "minimal", // minimal, standard, premium
      files: requestData.files || [], // Tableau de fichiers uploadés
      userId: requestData.userId,
      paymentMethod: requestData.paymentMethod,
      paymentType: requestData.paymentType, // card, mobile-money, orange-money
      phoneNumber: requestData.phoneNumber || null,
      cardInfo: requestData.cardInfo || null,
      transactionId: requestData.transactionId || null,
      amount: requestData.amount || 0,
      status: "pending", // pending, processing, completed, cancelled
      paymentStatus: "pending", // pending, completed, failed
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    // Créer la demande dans Firestore
    const docRef = await db.collection("correctionRequests").add(newRequest);

    console.log(`✅ Demande de correction créée avec l'ID: ${docRef.id}`);

    // Récupérer la demande créée
    const createdDoc = await docRef.get();
    const createdRequest = { id: docRef.id, ...createdDoc.data() };

    console.log("=== FIN createCorrectionRequest ===");

    return {
      success: true,
      message: "Demande de correction créée avec succès",
      data: createdRequest,
      requestId: docRef.id,
    };
  } catch (error) {
    console.error("❌ Erreur dans createCorrectionRequest:", error);
    console.log("=== FIN createCorrectionRequest (avec erreur) ===");
    return {
      success: false,
      message:
        error.message ||
        "Une erreur est survenue lors de la création de la demande",
    };
  }
};

/**
 * Mettre à jour le statut d'une demande de correction
 * @param {string} requestId - ID de la demande
 * @param {Object} updateData - Données à mettre à jour
 * @returns {Promise<Object>} - Résultat de la mise à jour
 */
exports.updateCorrectionRequestStatus = async (requestId, updateData) => {
  try {
    const timestamp = admin.firestore.FieldValue.serverTimestamp();

    const updateFields = {
      ...updateData,
      updatedAt: timestamp,
    };

    await db
      .collection("correctionRequests")
      .doc(requestId)
      .update(updateFields);

    console.log(`✅ Demande ${requestId} mise à jour:`, updateData);

    return {
      success: true,
      message: "Demande mise à jour avec succès",
    };
  } catch (error) {
    console.error("❌ Erreur mise à jour demande:", error);
    return {
      success: false,
      message: "Erreur lors de la mise à jour de la demande",
      error: error.message,
    };
  }
};

/**
 * Récupérer une demande de correction par son ID
 * @param {string} requestId - ID de la demande
 * @returns {Promise<Object>} - Demande de correction
 */
exports.getCorrectionRequestById = async (requestId) => {
  try {
    const doc = await db.collection("correctionRequests").doc(requestId).get();

    if (!doc.exists) {
      return {
        success: false,
        message: "Demande de correction non trouvée",
      };
    }

    return {
      success: true,
      data: { id: doc.id, ...doc.data() },
    };
  } catch (error) {
    console.error("❌ Erreur récupération demande:", error);
    return {
      success: false,
      message: "Erreur lors de la récupération de la demande",
      error: error.message,
    };
  }
};
