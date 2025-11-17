# 📚 Wiilloo Backend - Gestion des Épreuves et Corrections

**Version:** 1.0.0  
**Description:** Backend complet pour la gestion CRUD des épreuves, corrections et exercices de livres d'exercices avec intégration Google Drive, IA Gemini et notifications temps réel.

---

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Technologies](#technologies)
4. [Installation](#installation)
5. [Configuration](#configuration)
6. [Démarrage](#démarrage)
7. [Structure du Projet](#structure-du-projet)
8. [API Endpoints](#api-endpoints)
9. [Services Principaux](#services-principaux)
10. [Socket.IO - Notifications Temps Réel](#socketio---notifications-temps-réel)
11. [Authentification & Sécurité](#authentification--sécurité)
12. [Gestion des Fichiers](#gestion-des-fichiers)
13. [Intégration IA (Gemini)](#intégration-ia-gemini)
14. [Pagination](#pagination)
15. [Swagger Documentation](#swagger-documentation)
16. [Variables d'Environnement](#variables-denvironnement)
17. [Déploiement](#déploiement)
18. [Troubleshooting](#troubleshooting)

---

## 🎯 Vue d'Ensemble

**Wiilloo** est une plateforme éducative permettant de :

- **Créer et gérer des épreuves** (exercices, examens, devoirs)
- **Soumettre des demandes de correction** aux professeurs
- **Traiter les corrections** avec des délais variables (premium vs standard)
- **Utiliser l'IA Gemini** pour générer des corrections automatiques
- **Stocker les fichiers** sur Google Drive
- **Recevoir des notifications temps réel** via Socket.IO
- **Gérer les utilisateurs** et leurs profils

### Cas d'Usage Principaux

| Cas d'Usage | Description |
|---|---|
| **Créer une épreuve** | Upload de fichiers PDF/DOC/DOCX avec métadonnées |
| **Demander une correction** | Soumettre une épreuve pour correction (standard ou premium) |
| **Corriger une épreuve** | Les correcteurs traitent les demandes en batch |
| **Générer une correction IA** | Utiliser Gemini pour générer une correction automatique |
| **Télécharger les fichiers** | Récupérer les épreuves et corrections corrigées |
| **Notifications temps réel** | Recevoir les mises à jour via WebSocket |

---

## 🏗️ Architecture

### Architecture Générale

```
Frontend (React)
    ↓ HTTP/REST + Socket.IO
Express.js Backend
    ├─ Routes & Controllers
    ├─ Services & Business Logic
    └─ Configuration & Middleware
    ↓
External Services
    ├─ Google Cloud Firestore (Base de données)
    ├─ Google Drive API (Stockage fichiers)
    ├─ Google Generative AI (Gemini)
    └─ Google OAuth 2.0 (Authentification)
```

### Flux de Données

1. **Création d'une Épreuve** : Frontend → POST /api/epreuves → Controller → Service → Firebase + Google Drive
2. **Demande de Correction** : Frontend → POST /api/corrections → Controller → Service → Firebase → Socket.IO
3. **Correction par IA** : Frontend → POST /api/gemini/generate → Gemini API → Firebase → Socket.IO
4. **Notifications** : Frontend (Socket.IO) ← Backend (Socket.IO) ← Services

---

## 🛠️ Technologies

### Backend Framework
- **Express.js** (v4.21.1) - Framework web
- **Node.js** - Runtime JavaScript

### Base de Données & Stockage
- **Firebase Admin SDK** (v13.2.0)
- **Google Cloud Firestore** (v7.11.1) - Base de données NoSQL
- **Google Drive API** - Stockage cloud
- **googleapis** (v162.0.0) - Client Google APIs
- **multer** (v1.4.5-lts.2) - Upload fichiers
- **archiver** (v7.0.1) - Archives ZIP

### Intelligence Artificielle
- **Google Generative AI** (v0.24.1) - Gemini API
- **Google Cloud Vertex AI** (v1.10.0) - Alternative IA

### Authentification & Sécurité
- **google-auth-library** (v9.14.1)
- **Firebase Authentication**

### Notifications Temps Réel
- **Socket.IO** (v4.8.1) - WebSocket bidirectionnel

### Documentation API
- **swagger-jsdoc** (v6.2.8)
- **swagger-ui-express** (v5.0.1)

### Utilitaires
- **dotenv** (v16.4.7) - Variables d'environnement
- **cors** (v2.8.5) - CORS middleware
- **morgan** (v1.10.1) - Logger HTTP
- **cross-env** (v7.0.3) - Variables cross-platform
- **nodemon** (v3.1.7) - Rechargement auto

---

## 📦 Installation

### Prérequis

- **Node.js** >= 16.x
- **npm** >= 8.x
- **Compte Google Cloud** avec :
  - Firestore activé
  - Google Drive API activée
  - Google Generative AI API activée
  - OAuth 2.0 configuré

### Étapes

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd wiilloo-backend
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement** (voir section Configuration)

4. **Vérifier l'installation**
   ```bash
   npm run dev
   ```

---

## ⚙️ Configuration

### Variables d'Environnement

#### `.env.dev` (Développement)
```env
GOOGLE_DRIVE_CLIENT_ID=your_dev_client_id
GOOGLE_DRIVE_CLIENT_SECRET=your_dev_client_secret
GOOGLE_DRIVE_REFRESH_TOKEN="your_dev_refresh_token"
GOOGLE_DRIVE_FOLDER_ID=your_dev_folder_id
HOST=localhost
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
GEMINI_API_KEY=your_gemini_api_key
PAYMENT_SUCCESS_DISPLAY_DURATION_MS=4000
REQUEST_CREATION_MIN_DURATION_MS=3000
```

#### `.env.prod` (Production)
```env
GOOGLE_DRIVE_CLIENT_ID=your_prod_client_id
GOOGLE_DRIVE_CLIENT_SECRET=your_prod_client_secret
GOOGLE_DRIVE_REFRESH_TOKEN="your_prod_refresh_token"
GOOGLE_DRIVE_FOLDER_ID=your_prod_folder_id
HOST=0.0.0.0
PORT=5000
NODE_ENV=production
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
GEMINI_API_KEY=your_gemini_api_key
PAYMENT_SUCCESS_DISPLAY_DURATION_MS=2000
REQUEST_CREATION_MIN_DURATION_MS=1500
```

### Configuration Firebase

Créer `src/config/serviceAccountKey.js` avec les credentials du compte de service.

Collections Firestore requises :
- `epreuves` - Épreuves/exercices
- `corrections` - Demandes de correction
- `users` - Profils utilisateurs
- `correcteurs` - Informations des correcteurs

### Configuration Google Drive

1. Créer un dossier Google Drive
2. Obtenir le `FOLDER_ID` depuis l'URL
3. Partager avec le compte de service

### Configuration Gemini API

1. Activer l'API Google Generative AI
2. Créer une clé API depuis Google Cloud Console
3. Ajouter dans `.env.dev` et `.env.prod`

---

## 🚀 Démarrage

### Mode Développement
```bash
npm run dev
```
Serveur sur `http://localhost:5000` avec rechargement automatique.

### Mode Production
```bash
npm start
```

### Vérifier le serveur
```bash
curl http://localhost:5000
```

---

## 📁 Structure du Projet

```
wiilloo-backend/
├── src/
│   ├── app.js                    # Configuration Express
│   ├── config/                   # Configuration centralisée
│   │   ├── firebase.config.js
│   │   ├── google-auth-config.js
│   │   ├── serviceAccountKey.js
│   │   └── swagger.config.js
│   ├── routes/                   # Routes API
│   │   ├── health.routes.js
│   │   ├── epreuve.routes.js
│   │   ├── correction.routes.js
│   │   ├── upload.routes.js
│   │   ├── gemini.routes.js
│   │   └── user.routes.js
│   ├── controllers/              # Contrôleurs
│   │   ├── epreuve/
│   │   ├── correction/
│   │   ├── upload/
│   │   ├── gemini/
│   │   └── user/
│   ├── services/                 # Logique métier
│   │   ├── epreuve/
│   │   ├── correction/
│   │   ├── upload/
│   │   ├── gemini/
│   │   ├── correcteur/
│   │   ├── download/
│   │   ├── fichier/
│   │   └── user/
│   ├── helpers/                  # Utilitaires
│   └── middleware/               # Middlewares
├── public/
│   └── admin/                    # Interface admin
├── scripts/                      # Scripts utilitaires
├── server.js                     # Point d'entrée
├── socket.js                     # Configuration Socket.IO
├── package.json
├── .env.dev
├── .env.prod
├── .env.example
├── .gitignore
├── README.md
├── TODO.md
├── PAGINATION_GUIDE.md
├── SWAGGER_README.md
├── firebase-indexes-required.md
├── uploads/                      # Uploads temporaires
└── node_modules/
```

---

## 🔌 API Endpoints

### Health Check
```http
GET /api/health
```

### Épreuves (CRUD)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/epreuves` | Récupérer toutes les épreuves (pagination) |
| GET | `/api/epreuves/:id` | Récupérer une épreuve |
| POST | `/api/epreuves` | Créer une épreuve |
| PUT | `/api/epreuves/:id` | Mettre à jour une épreuve |
| DELETE | `/api/epreuves/:id` | Supprimer une épreuve |
| PATCH | `/api/epreuves/:id/archive` | Archiver une épreuve |

### Corrections (CRUD)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/corrections` | Récupérer toutes les corrections |
| GET | `/api/corrections/:id` | Récupérer une correction |
| POST | `/api/corrections` | Créer une demande |
| PUT | `/api/corrections/:id` | Mettre à jour |
| DELETE | `/api/corrections/:id` | Supprimer |
| POST | `/api/corrections/:id/submit` | Soumettre |
| POST | `/api/corrections/:id/approve` | Approuver |
| POST | `/api/corrections/:id/reject` | Rejeter |
| GET | `/api/corrections/status/:status` | Par statut |

Statuts : `pending`, `in_progress`, `completed`, `rejected`

### Upload Fichiers

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/upload` | Upload un fichier |
| POST | `/api/upload/multiple` | Upload plusieurs fichiers |
| DELETE | `/api/upload/:fileId` | Supprimer un fichier |

Formats acceptés : PDF, DOC, DOCX, ODT, RTF (max 10MB)

### Gemini (IA)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/gemini/generate-correction` | Générer une correction |
| POST | `/api/gemini/generate-exercise` | Générer un exercice |

### Utilisateurs

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/users/:id` | Récupérer un profil |
| POST | `/api/users` | Créer un profil |

---

## 🔧 Services Principaux

### Service Épreuve
Gère la création, modification et suppression des épreuves avec métadonnées.

### Service Correction
Gère les demandes de correction et leur cycle de vie (pending → in_progress → completed/rejected).

### Service Upload
Gère l'upload vers Google Drive avec validation des formats et gestion des erreurs.

### Service Gemini
Intégration avec Google Generative AI pour corrections et exercices automatiques.

### Service Correcteur
Gère les informations des correcteurs et leurs disponibilités.

### Service Utilisateur
Gère les profils utilisateurs et leurs préférences.

---

## 📡 Socket.IO - Notifications Temps Réel

### Configuration
- **Transports :** WebSocket + Polling
- **Reconnexion automatique :** Oui
- **Timeout ping :** 2 minutes
- **Buffer max :** 100MB

### Événements Client → Serveur
```javascript
socket.emit('join_user', userId);
socket.emit('join_epreuve', epreuveId);
socket.emit('upload_progress', { progress: 50 });
```

### Événements Serveur → Client
```javascript
socket.on('epreuve_created', (data) => {});
socket.on('correction_submitted', (data) => {});
socket.on('correction_approved', (data) => {});
socket.on('error', (error) => {});
```

### Utilisation dans les Services
```javascript
const socket = require('../../socket');

// À un utilisateur spécifique
socket.emitToUser(userId, 'correction_approved', data);

// À une épreuve spécifique
socket.emitToEpreuve(epreuveId, 'epreuve_updated', data);

// À tous les clients
socket.emitToAll('system_notification', data);
```

---

## 🔐 Authentification & Sécurité

### Google OAuth 2.0
Configurée dans `src/config/google-auth-config.js` pour l'authentification Google Drive.

### Firebase Authentication
Utilisée pour l'authentification des utilisateurs.

### CORS
Configuré pour accepter toutes les origines en développement. **À restreindre en production !**

### Validation des Fichiers
- Vérification de l'extension
- Vérification du type MIME
- Limite : 10MB par fichier
- Formats : PDF, DOC, DOCX, ODT, RTF

---

## 📂 Gestion des Fichiers

### Upload vers Google Drive
```javascript
const uploadService = require('../../services/upload/uploadToGoogleDrive');
const result = await uploadService({
  fileBuffer: buffer,
  fileName: 'epreuve.pdf',
  mimeType: 'application/pdf'
});
```

### Téléchargement
```javascript
const downloadService = require('../../services/download/downloadFileService');
const fileBuffer = await downloadService(fileId);
```

### Suppression
```javascript
const deleteService = require('../../services/upload/deleteFromGoogleDrive');
await deleteService(fileId);
```

---

## 🤖 Intégration IA (Gemini)

### Configuration
```javascript
const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });
```

### Générer une Correction
```bash
curl -X POST http://localhost:5000/api/gemini/generate-correction \
  -H "Content-Type: application/json" \
  -d '{
    "epreuveId": "123",
    "prompt": "Corriger cet exercice",
    "context": "Niveau Terminale"
  }'
```

### Générer un Exercice
```bash
curl -X POST http://localhost:5000/api/gemini/generate-exercise \
  -H "Content-Type: application/json" \
  -d '{
    "matiere": "Mathématiques",
    "niveau": "Terminale",
    "theme": "Dérivées",
    "difficulty": "moyen"
  }'
```

---

## 📄 Pagination

### Paramètres

| Paramètre | Type | Défaut | Description |
|-----------|------|--------|-------------|
| `page` | number | 1 | Numéro de page |
| `limit` | number | 10 | Éléments par page |
| `sort` | string | `-createdAt` | Champ de tri |
| `filter` | object | {} | Filtres additionnels |

### Exemple
```bash
curl "http://localhost:5000/api/epreuves?page=2&limit=20&sort=-createdAt"
```

---

## 📖 Swagger Documentation

Accédez à la documentation interactive :
```
http://localhost:5000/api-docs
```

Voir aussi : `SWAGGER_README.md` pour plus de détails.

---

## 🚢 Déploiement

### Préparation

1. **Vérifier les variables d'environnement** (`.env.prod`)
2. **Tester en production locale** : `NODE_ENV=production npm start`
3. **Vérifier les logs** pour les erreurs

### Déploiement sur Heroku

```bash
heroku create wiilloo-backend
heroku config:set NODE_ENV=production
heroku config:set GOOGLE_DRIVE_CLIENT_ID=...
# Ajouter toutes les variables d'environnement
git push heroku main
```

### Déploiement sur Cloud Run

```bash
gcloud run deploy wiilloo-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --set-env-vars NODE_ENV=production,GOOGLE_DRIVE_CLIENT_ID=...
```

---

## 🐛 Troubleshooting

### Le serveur ne démarre pas

**Vérifier :**
- Variables d'environnement configurées
- Firebase credentials valides
- Port 5000 disponible
- Node.js version >= 16

```bash
npm run dev
```

### Erreur Firebase

**Vérifier :**
- `serviceAccountKey.js` existe et est valide
- Firestore activé dans Google Cloud Console
- Collections créées dans Firestore

### Erreur Google Drive

**Vérifier :**
- `GOOGLE_DRIVE_REFRESH_TOKEN` valide
- Google Drive API activée
- Dossier partagé avec le compte de service

### Erreur Gemini

**Vérifier :**
- `GEMINI_API_KEY` valide
- Google Generative AI API activée
- Quota API non dépassé

### Socket.IO ne fonctionne pas

**Vérifier :**
- CORS configuré correctement
- WebSocket supporté par le navigateur
- Pas de proxy bloquant les WebSockets

---

## 📝 TODO

Voir `TODO.md` pour les tâches en cours :
- Corrections par batch
- Gestion de la reconnexion Socket.IO

---

## 📚 Documentation Additionnelle

- **PAGINATION_GUIDE.md** - Guide détaillé de la pagination
- **SWAGGER_README.md** - Documentation Swagger
- **firebase-indexes-required.md** - Indexes Firestore requis

---

## 📄 Licence

ISC

---

## 👨‍💻 Support

Pour toute question ou problème, consultez :
1. La documentation Swagger : `/api-docs`
2. Les fichiers de documentation
3. Les logs du serveur : `npm run dev`

**Dernière mise à jour :** 2025-01-17
