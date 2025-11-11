const express = require('express');
const router = express.Router();
const correctionController = require('../controllers/correction');

/**
 * Routes pour les corrections
 * Utilise les contrôleurs modulaires importés depuis index.js
 */

// GET /api/corrections - Récupérer toutes les corrections avec pagination
router.get('/', correctionController.getCorrections);

// GET /api/corrections/:id - Récupérer une correction par son ID
router.get('/:id', correctionController.getCorrectionById);

// POST /api/corrections - Créer une nouvelle correction
router.post('/', correctionController.createCorrection);

// PUT /api/corrections/:id - Mettre à jour une correction
router.put('/:id', correctionController.updateCorrection);

// DELETE /api/corrections/:id - Supprimer une correction
router.delete('/:id', correctionController.deleteCorrection);

// PATCH /api/corrections/:id/archive - Archiver une correction
router.patch('/:id/archive', correctionController.archiveCorrection);

// POST /api/corrections/payment - Traiter un paiement (OM/MOMO/Card)
router.post('/payment', correctionController.processPayment);

// POST /api/corrections/request - Créer une demande de correction
router.post('/request', correctionController.createCorrectionRequest);

// POST /api/corrections/payment-and-request - Endpoint combiné: Paiement + Création demande
router.post('/payment-and-request', correctionController.paymentAndRequest);

module.exports = router;
