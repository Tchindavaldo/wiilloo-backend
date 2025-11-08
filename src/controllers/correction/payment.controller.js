const paymentService = require('../../services/correction/payment.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour traiter les paiements (OM/MOMO/Card)
 * Gère le flow de paiement avec Socket.IO pour les notifications temps réel
 */
module.exports = async (req, res) => {
  try {
    const {
      paymentMethod, // 'credit-card', 'mobile-money', 'orange-money'
      paymentType, // 'card', 'mobile-money', 'orange-money'
      phoneNumber,
      cardNumber,
      cardHolder,
      expiryDate,
      cvv,
      amount,
      userId,
      requestId, // ID de la demande de correction (optionnel si pas encore créée)
    } = req.body;

    console.log('💳 Traitement paiement:', { paymentMethod, paymentType, amount, userId });

    // Validation
    if (!paymentMethod || !userId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Données obligatoires manquantes: paymentMethod, userId, amount',
      });
    }

    let paymentResult;

    // Traitement selon le type de paiement
    if (paymentMethod === 'credit-card') {
      // === PAIEMENT PAR CARTE ===
      console.log('🔵 Traitement paiement carte...');

      // Traiter le paiement par carte
      paymentResult = await paymentService.processCardPayment({
        cardNumber,
        cardHolder,
        expiryDate,
        cvv,
        amount,
        userId,
      });

      if (!paymentResult.success) {
        return res.status(400).json(paymentResult);
      }

      // Enregistrer la transaction
      await paymentService.savePaymentTransaction({
        transactionId: paymentResult.transactionId,
        userId,
        amount,
        paymentType: 'card',
        paymentMethod: 'credit-card',
        status: 'completed',
        correctionRequestId: requestId,
      });

      // Émettre via Socket.IO : Transaction effectuée
      setTimeout(() => {
        socket.emitToUser(userId, 'payment_completed', {
          transactionId: paymentResult.transactionId,
          status: 'completed',
          message: 'Paiement par carte effectué avec succès',
        });
        console.log('✅ Socket.IO: payment_completed envoyé');
      }, 3000); // Après 3 secondes

      return res.status(200).json({
        success: true,
        message: 'Paiement par carte initié avec succès',
        data: {
          transactionId: paymentResult.transactionId,
          status: 'processing',
          paymentType: 'card',
        },
      });

    } else if (paymentMethod === 'mobile-money' || paymentMethod === 'orange-money') {
      // === PAIEMENT MOBILE (OM/MOMO) ===
      console.log('🟢 Traitement paiement mobile...');

      // Validation du numéro de téléphone
      if (!phoneNumber) {
        return res.status(400).json({
          success: false,
          message: 'Numéro de téléphone requis pour le paiement mobile',
        });
      }

      // Initialiser le paiement mobile
      paymentResult = await paymentService.initializeMobilePayment({
        paymentType: paymentMethod,
        phoneNumber,
        amount,
        userId,
      });

      if (!paymentResult.success) {
        return res.status(400).json(paymentResult);
      }

      // Enregistrer la transaction
      await paymentService.savePaymentTransaction({
        transactionId: paymentResult.transactionId,
        userId,
        amount,
        paymentType: paymentMethod,
        paymentMethod,
        phoneNumber,
        status: 'pending',
        correctionRequestId: requestId,
      });

      // Émettre via Socket.IO : Paiement initialisé (après 3s)
      setTimeout(() => {
        socket.emitToUser(userId, 'payment_initialized', {
          transactionId: paymentResult.transactionId,
          status: 'pending',
          message: 'Paiement initialisé. Veuillez confirmer sur votre téléphone.',
          ussdCode: '*150#',
        });
        console.log('✅ Socket.IO: payment_initialized envoyé');
      }, 3000);

      // Émettre via Socket.IO : Transaction validée (après 5s supplémentaires = 8s total)
      setTimeout(async () => {
        // Vérifier le statut du paiement
        const statusResult = await paymentService.checkMobilePaymentStatus(
          paymentResult.transactionId
        );

        socket.emitToUser(userId, 'payment_validated', {
          transactionId: paymentResult.transactionId,
          status: statusResult.status,
          message: 'Transaction validée avec succès',
        });
        console.log('✅ Socket.IO: payment_validated envoyé');

        // Mettre à jour le statut de la transaction dans la base de données
        await paymentService.savePaymentTransaction({
          transactionId: paymentResult.transactionId,
          userId,
          amount,
          paymentType: paymentMethod,
          paymentMethod,
          phoneNumber,
          status: 'completed',
          correctionRequestId: requestId,
        });
      }, 8000);

      return res.status(200).json({
        success: true,
        message: 'Paiement mobile initié avec succès',
        data: {
          transactionId: paymentResult.transactionId,
          status: 'pending',
          paymentType: paymentMethod,
          ussdCode: '*150#',
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Méthode de paiement non supportée',
      });
    }
  } catch (error) {
    console.error('❌ Erreur dans payment controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur lors du traitement du paiement',
      error: error.message,
    });
  }
};
