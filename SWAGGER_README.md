# 📚 Wiilloo Backend API Documentation

## 🚀 Accès à la Documentation Swagger

Une fois le serveur démarré, accédez à la documentation interactive Swagger à l'adresse :

**http://localhost:3000/api-docs**

## 📋 Endpoints Disponibles

### 🏥 Health Check
- `GET /api/health` - Vérifier l'état du serveur

### 📝 Épreuves
- `GET /api/epreuves` - Récupérer toutes les épreuves (avec pagination cursor-based)
- `POST /api/epreuves` - Créer une nouvelle épreuve
- `GET /api/epreuves/{id}` - Récupérer une épreuve par ID
- `PUT /api/epreuves/{id}` - Mettre à jour une épreuve
- `DELETE /api/epreuves/{id}` - Supprimer une épreuve

### ✅ Corrections
- `GET /api/corrections` - Récupérer toutes les corrections (avec pagination cursor-based)
- `POST /api/corrections` - Créer une nouvelle correction
- `GET /api/corrections/{id}` - Récupérer une correction par ID
- `PUT /api/corrections/{id}` - Mettre à jour une correction
- `DELETE /api/corrections/{id}` - Supprimer une correction

### 📤 Upload & Download
- `POST /api/upload` - Uploader un fichier (multipart/form-data)
- `POST /api/upload/base64` - Uploader un fichier en base64
- `GET /api/upload/download/{fileId}` - Télécharger un fichier

## 🔍 Filtres Avancés pour GET /api/epreuves

```
GET /api/epreuves?matiere=Math&niveau=Terminale&categorie=Examen&annee=2024&schoolName=Lycée Hugo&search=algèbre&cursor=0&limit=18
```

### Paramètres de filtrage :
- `matiere` - Filtrer par matière
- `niveau` - Filtrer par niveau scolaire
- `categorie` - Filtrer par catégorie d'épreuve
- `annee` - Filtrer par année scolaire
- `schoolName` - Filtrer par nom d'école
- `search` - Recherche textuelle dans tous les champs
- `createdBy` - Filtrer par créateur
- `status` - Filtrer par statut (active/archived)

### Paramètres de pagination :
- `cursor` - Position du curseur (défaut: 0)
- `limit` - Nombre d'éléments par page (défaut: 18)
- `sort` - Critère de tri (date_desc, date_asc, titre_asc, titre_desc, etc.)
- `lastDocId` - ID du dernier document (pour pagination)
- `lastDocData` - Données du dernier document (pour pagination)

## 📊 Structure Google Drive

```
API/
  WIILLOO/
    IMAGE/
      {schoolName}/
        {epreuveId}/
          exercice/           (fichiers de l'épreuve)
          correction/
            {correctionId_1}/ (fichiers de la correction 1)
            {correctionId_2}/ (fichiers de la correction 2)
```

## 🎯 Exemples d'Utilisation

### Créer une épreuve
```json
POST /api/epreuves
{
  "titre": "Examen de Mathématiques",
  "matiere": "Mathématiques",
  "niveau": "Terminale",
  "categorie": "Examen Final",
  "schoolName": "Lycée Victor Hugo",
  "annee": 2024,
  "createdBy": "prof123"
}
```

### Créer une correction
```json
POST /api/corrections
{
  "titre": "Correction - Examen Math",
  "epreuveId": "epreuve123",
  "annee": 2024,
  "qualityLevel": "premium",
  "correcteur": {
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@ecole.fr",
    "specialite": "Mathématiques"
  },
  "createdBy": "prof123"
}
```

### Upload d'un fichier
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@examen.pdf" \
  -F "schoolName=Lycée Hugo" \
  -F "epreuveId=epreuve123" \
  -F "folderType=exercice"
```

### Télécharger un fichier
```bash
curl -O -J http://localhost:3000/api/upload/download/1ABC...XYZ
```

## 🔧 Fonctionnalités Avancées

### Pagination Cursor-Based
- Performance optimisée pour millions de documents
- Utilise `startAfter()` de Firestore
- Pas d'OFFSET, performance constante

### Système de Correcteurs
- Création/récupération automatique par email
- Compteur de corrections par correcteur
- Liaison automatique avec les corrections

### Compteur de Téléchargements
- Incrémentation automatique à chaque téléchargement
- Suivi par épreuve et par correction
- Recherche automatique du document parent

### Support Multi-Fichiers
- Tableau `fichiers[]` pour chaque épreuve/correction
- Ajout automatique lors de l'upload
- Support tous formats (PDF, DOCX, PNG, etc.)

## 🚀 Démarrage

1. Installer les dépendances : `npm install`
2. Configurer `.env.dev` avec les credentials
3. Démarrer le serveur : `npm run dev`
4. Accéder à la doc : http://localhost:3000/api-docs

La documentation Swagger est interactive et permet de tester tous les endpoints directement depuis l'interface web!
