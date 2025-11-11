const { db } = require('../../config/firebase.config');
const admin = require('firebase-admin');

/**
 * Service pour gérer les utilisateurs
 */

/**
 * Créer ou mettre à jour un utilisateur après authentification (Google ou Phone)
 */
exports.createOrUpdateUser = async (userData) => {
  try {
    const { uid, email, displayName, photoURL, phoneNumber } = userData;

    // Validation : uid requis + (email OU phoneNumber)
    if (!uid) {
      return {
        success: false,
        message: 'UID requis',
      };
    }

    if (!email && !phoneNumber) {
      return {
        success: false,
        message: 'Email ou numéro de téléphone requis',
      };
    }
    
    const usersRef = db.collection('users');
    let querySnapshot;
    
    // Vérifier si l'utilisateur existe déjà par email OU phoneNumber
    if (email) {
      querySnapshot = await usersRef.where('email', '==', email).limit(1).get();
    } else if (phoneNumber) {
      querySnapshot = await usersRef.where('phoneNumber', '==', phoneNumber).limit(1).get();
    }

    if (querySnapshot && !querySnapshot.empty) {
      // Utilisateur existe déjà - Mise à jour
      const existingUserDoc = querySnapshot.docs[0];
      const userId = existingUserDoc.id;
      
      const updateData = {
        uid, // Mettre à jour le uid Firebase Auth
        lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      // Ajouter les champs optionnels s'ils existent
      if (displayName) updateData.displayName = displayName;
      if (photoURL) updateData.photoURL = photoURL;
      if (phoneNumber) updateData.phoneNumber = phoneNumber;
      if (email) updateData.email = email;
      
      await usersRef.doc(userId).update(updateData);

      const updatedUser = await usersRef.doc(userId).get();
      
      return {
        success: true,
        message: 'Utilisateur mis à jour avec succès',
        user: {
          id: userId,
          ...updatedUser.data(),
        },
      };
    } else {
      // Nouvel utilisateur - Création avec ID auto-généré par Firestore
      const newUser = {
        uid, // UID de Firebase Auth
        email: email || null,
        displayName: displayName || null,
        photoURL: photoURL || null,
        phoneNumber: phoneNumber || null,
        role: 'user', // Par défaut
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastLoginAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      // add() génère automatiquement l'ID
      const docRef = await usersRef.add(newUser);

      return {
        success: true,
        message: 'Utilisateur créé avec succès',
        user: {
          id: docRef.id, // ID généré automatiquement par Firestore
          ...newUser,
        },
      };
    }
  } catch (error) {
    console.error('❌ Erreur createOrUpdateUser:', error);
    return {
      success: false,
      message: 'Erreur lors de la gestion de l\'utilisateur',
      error: error.message,
    };
  }
};

/**
 * Récupérer un utilisateur par son ID
 */
exports.getUserById = async (userId) => {
  try {
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return {
        success: false,
        message: 'Utilisateur non trouvé',
      };
    }

    return {
      success: true,
      user: {
        id: userDoc.id,
        ...userDoc.data(),
      },
    };
  } catch (error) {
    console.error('❌ Erreur getUserById:', error);
    return {
      success: false,
      message: 'Erreur lors de la récupération de l\'utilisateur',
      error: error.message,
    };
  }
};
