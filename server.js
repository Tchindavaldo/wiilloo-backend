// Chargement des variables d'environnement
if (process.env.NODE_ENV === "production") {
  require("dotenv").config({ path: ".env.prod" });
} else {
  require("dotenv").config({ path: ".env.dev" });
}

const app = require('./src/app');
const http = require('http');
const socket = require('./socket');

const HOST = process.env.HOST || '0.0.0.0';
const PORT = process.env.PORT || 5000;

// Création du serveur HTTP
const server = http.createServer(app);

// Configuration de Socket.io
socket.init(server);

// Démarrage du serveur
server.listen(PORT, HOST, () => {
  console.log(`🚀 Serveur Wiilloo lancé sur http://localhost:${PORT}`);
  console.log(`📚 Backend de gestion des épreuves et corrections`);
  console.log(`🌍 Environnement: ${process.env.NODE_ENV || 'développement'}`);
  console.log(`⚡ Socket.IO activé pour les notifications temps réel`);
});

// Gestion des erreurs non capturées
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Gestion de l'arrêt propre du serveur
process.on('SIGTERM', () => {
  console.log('⚠️  SIGTERM reçu. Arrêt du serveur...');
  server.close(() => {
    console.log('✅ Serveur arrêté proprement');
  });
});

process.on('SIGINT', () => {
  console.log('\n⚠️  SIGINT reçu. Arrêt du serveur...');
  server.close(() => {
    console.log('✅ Serveur arrêté proprement');
    process.exit(0);
  });
});

module.exports = server;
