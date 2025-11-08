const express = require('express');
const router = express.Router();

/**
 * Route de vérification de santé du serveur
 * GET /health
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '✅ Serveur Wiilloo opérationnel',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

module.exports = router;
