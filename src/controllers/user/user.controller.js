const userService = require('../../services/user/user.service');

/**
 * Créer ou mettre à jour un utilisateur après authentification Google
 */
exports.createOrUpdateUser = async (req, res) => {
  try {
    const { uid, email, displayName, photoURL, phoneNumber } = req.body;

    console.log('📝 Création/Mise à jour utilisateur:', { 
      uid, 
      email: email || 'N/A', 
      phoneNumber: phoneNumber || 'N/A',
      authMethod: email ? 'Google' : 'Phone'
    });

    const result = await userService.createOrUpdateUser({
      uid,
      email,
      displayName,
      photoURL,
      phoneNumber,
    });

    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(400).json(result);
    }
  } catch (error) {
    console.error('❌ Erreur controller createOrUpdateUser:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};

/**
 * Récupérer un utilisateur par son ID
 */
exports.getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await userService.getUserById(userId);

    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(404).json(result);
    }
  } catch (error) {
    console.error('❌ Erreur controller getUserById:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: error.message,
    });
  }
};
