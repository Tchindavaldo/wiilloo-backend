const express = require('express');
const router = express.Router();
const userController = require('../controllers/user/user.controller');

/**
 * Routes pour la gestion des utilisateurs
 */

// POST /api/users/auth - Créer ou mettre à jour un utilisateur après Google Auth
router.post('/auth', userController.createOrUpdateUser);

// GET /api/users/:userId - Récupérer un utilisateur par son ID
router.get('/:userId', userController.getUserById);

module.exports = router;
