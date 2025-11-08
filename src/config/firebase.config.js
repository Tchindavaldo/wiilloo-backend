// src/config/firebase.config.js
require('dotenv').config();
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.js');

// Initialisation de Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: `${process.env.FB_PROJECT_ID}.appspot.com`,
  universeDomain: process.env.FB_UNIVERSE_DOMAIN,
});

const db = admin.firestore();
const bucket = admin.storage().bucket();

// Configuration des collections
const collections = {
  epreuves: 'epreuves',
  corrections: 'corrections',
  users: 'users',
};

console.log('✅ Firebase Admin initialisé avec succès');

module.exports = {
  admin,
  db,
  bucket,
  collections,
};
