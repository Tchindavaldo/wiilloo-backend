const correctionRequestService = require('../../services/correction/correctionRequest.service');
const socket = require('../../../socket');

/**
 * Contrôleur pour créer une demande de correction
 * Gère le flow complet : paiement -> création de la demande avec Socket.IO
 */
module.exports = async (req, res) => {
  try {
    const {
      title,
      description,
      dueDate,
      priority,
      quality,
      files, // Tableau de fichiers uploadés (URLs Google Drive)
      userId,
      paymentMethod,
      paymentType,
      phoneNumber,
      cardInfo,
      transactionId, // ID de transaction du paiement (déjà effectué)
      amount,
    } = req.body;

    console.log('📝 Création demande de correction:', { title, userId, quality });

    // Validation des données obligatoires
    if (!title || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Données obligatoires manquantes: title, userId',
      });
    }

    // Validation des fichiers
    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Au moins un fichier est requis',
      });
    }

    // Retourner immédiatement la réponse au client
    res.status(202).json({
      success: true,
      message: 'Demande de correction en cours de création',
      status: 'processing',
    });

    // === TRAITEMENT ASYNCHRONE AVEC SOCKET.IO ===

    // Émettre via Socket.IO : Création en cours
    setTimeout(() => {
      socket.emitToUser(userId, 'request_creation_started', {
        message: 'Création de la demande en cours...',
        status: 'processing',
      });
      console.log('✅ Socket.IO: request_creation_started envoyé');
    }, 3000); // Après 3 secondes

    // Créer la demande de correction
    setTimeout(async () => {
      try {
        const requestData = {
          title,
          description,
          dueDate,
          priority,
          quality,
          files,
          userId,
          paymentMethod,
          paymentType,
          phoneNumber,
          cardInfo,
          transactionId,
          amount,
        };

        const result = await correctionRequestService.createCorrectionRequest(requestData);

        if (result.success) {
          // Émettre via Socket.IO : Création effectuée
          socket.emitToUser(userId, 'request_created', {
            message: 'Demande de correction créée avec succès',
            status: 'completed',
            data: result.data,
            requestId: result.requestId,
          });
          console.log('✅ Socket.IO: request_created envoyé');

          // Émettre aussi à tous les admins (optionnel)
          socket.emitToAll('new_correction_request', {
            message: 'Nouvelle demande de correction reçue',
            data: result.data,
          });
        } else {
          // Émettre via Socket.IO : Erreur de création
          socket.emitToUser(userId, 'request_creation_failed', {
            message: result.message || 'Erreur lors de la création de la demande',
            status: 'failed',
          });
          console.log('❌ Socket.IO: request_creation_failed envoyé');
        }
      } catch (error) {
        console.error('❌ Erreur création demande:', error);
        socket.emitToUser(userId, 'request_creation_failed', {
          message: 'Erreur lors de la création de la demande',
          status: 'failed',
          error: error.message,
        });
      }
    }, 6000); // Après 6 secondes (3s + 3s)

  } catch (error) {
    console.error('❌ Erreur dans correctionRequest controller:', error);
    
    // Si la réponse n'a pas encore été envoyée
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: 'Erreur serveur lors de la création de la demande',
        error: error.message,
      });
    }
  }
};
