const express = require("express");
const cors = require('cors');
const morgan = require('morgan');
const { swaggerUi, specs } = require('./config/swagger.config');

// Import des routes
const healthRouter = require("./routes/health.routes");
const epreuveRouter = require("./routes/epreuve.routes");
const correctionRouter = require("./routes/correction.routes");
const uploadRouter = require("./routes/upload.routes");
const geminiRouter = require("./routes/gemini.routes");
const userRouter = require("./routes/user.routes");

// Configuration de l'application Express
const app = express();

// Middleware pour parser le JSON et les données URL-encoded
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Servir les fichiers statiques de l'interface d'administration
app.use('/admin', express.static('public/admin'));

// Configuration CORS - Accepte toutes les origines
app.use(
  cors({
    origin: "*", // Accepte toutes les origines
    methods: "*", // Accepte toutes les méthodes HTTP
    allowedHeaders: "*", // Accepte tous les headers
    exposedHeaders: "*", // Expose tous les headers
    credentials: true, // Autorise les credentials
  }),
);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Wiilloo API Documentation'
}));

// Routes principales
app.use("/api/health", healthRouter);
app.use("/api/epreuves", epreuveRouter);
app.use("/api/corrections", correctionRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/gemini", geminiRouter);
app.use("/api/users", userRouter);

// Route racine pour vérifier que le serveur fonctionne
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 API Wiilloo - Gestion des Épreuves et Corrections",
    version: "1.0.0",
    endpoints: {
      health: "/health",
      epreuves: "/api/epreuves",
      corrections: "/api/corrections",
      upload: "/api/upload",
      gemini: "/api/gemini",
    },
  });
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "❌ Route non trouvée",
    path: req.originalUrl,
    method: req.method,
  });
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error("❌ Erreur non gérée:", err);
  res.status(err.status || 500).json({
    success: false,
    message: "Une erreur est survenue sur le serveur",
    error: process.env.NODE_ENV === "development" ? err.message : "Erreur interne du serveur",
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

module.exports = app;
