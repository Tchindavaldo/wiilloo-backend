// socket.js - Configuration de Socket.IO pour les notifications temps réel
let io;

module.exports = {
  init: (server) => {
    io = require("socket.io")(server, {
      cors: {
        origin: "*",
        methods: ["*"],
        allowedHeaders: ["*"],
        credentials: true,
      },
      // Configuration optimisée pour les connexions
      pingTimeout: 120000, // 2 minutes
      pingInterval: 25000, // Ping toutes les 25s
      upgradeTimeout: 30000, // 30s pour l'upgrade vers WebSocket
      maxHttpBufferSize: 1e8, // 100MB pour les gros messages
      transports: ["websocket", "polling"],
      allowEIO3: true,

      // Reconnexion automatique
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,

      // Logging pour debug en développement
      ...(process.env.NODE_ENV !== "production" && {
        connectTimeout: 45000,
      }),
    });

    io.on("connection", (socket) => {
      console.log("🟢 Client connecté:", socket.id);

      // Rejoindre une room utilisateur
      socket.on("join_user", (userId) => {
        socket.join(userId);
        console.log(`🔐 Socket ${socket.id} a rejoint la room user: ${userId}`);
      });

      // Rejoindre une room d'épreuve
      socket.on("join_epreuve", (epreuveId) => {
        socket.join(`epreuve_${epreuveId}`);
        console.log(`📝 Socket ${socket.id} a rejoint la room épreuve: ${epreuveId}`);
      });

      // Notification de progression d'upload
      socket.on("upload_progress", (data) => {
        console.log(`📤 Progression upload: ${data.progress}%`);
      });

      socket.on("disconnect", () => {
        console.log("🔴 Client déconnecté:", socket.id);
      });
    });

    console.log("✅ Socket.IO initialisé avec succès");
    return io;
  },

  getIO: () => {
    if (!io) {
      throw new Error("❌ Socket.io non initialisé ! Appelez init() d'abord.");
    }
    return io;
  },

  // Méthode helper pour émettre des notifications
  emitToUser: (userId, event, data) => {
    if (io) {
      io.to(userId).emit(event, data);
    }
  },

  emitToEpreuve: (epreuveId, event, data) => {
    if (io) {
      io.to(`epreuve_${epreuveId}`).emit(event, data);
    }
  },

  emitToAll: (event, data) => {
    if (io) {
      io.emit(event, data);
    }
  },
};
