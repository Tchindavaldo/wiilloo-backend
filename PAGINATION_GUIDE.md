# Guide de Pagination - API Épreuves

## 📚 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Pagination Globale (Verticale)](#pagination-globale-verticale)
3. [Pagination Horizontale (Par Groupe)](#pagination-horizontale-par-groupe)
4. [Paramètres de Requête](#paramètres-de-requête)
5. [Structure de Réponse](#structure-de-réponse)
6. [Exemples Complets](#exemples-complets)

---

## Vue d'ensemble

L'API `/api/epreuves` propose deux modes de pagination complémentaires :

### 🔸 **Pagination Globale (Verticale)**
Navigation entre les **groupes** d'épreuves (ex: toutes les écoles, tous les niveaux)
- Affiche plusieurs groupes par page
- Chaque groupe affiche un nombre limité d'épreuves (`itemsPerGroup`)
- Permet de découvrir tous les groupes progressivement

### 🔸 **Pagination Horizontale (Par Groupe)**
Navigation dans les **épreuves d'un groupe spécifique** (ex: toutes les épreuves d'ISSTAG)
- Cible un groupe unique via ses critères (ex: `schoolName=ISSTAG`)
- Récupère les épreuves suivantes du groupe avec `groupOffset`
- Idéal pour "Voir plus" sur un groupe tronqué

---

## Pagination Globale (Verticale)

### 📌 **Cas d'usage**
- Afficher une liste de tous les groupes (écoles, niveaux, etc.)
- Permettre à l'utilisateur de parcourir tous les groupes disponibles
- Chaque groupe affiche un aperçu limité de ses épreuves

### 🔧 **Paramètres Requis**

| Paramètre | Type | Requis | Défaut | Description |
|-----------|------|--------|--------|-------------|
| `groupBy` | string | ✅ Oui | - | Champ(s) de regroupement : `schoolName`, `niveau`, `schoolName,niveau`, etc. |
| `itemsPerGroup` | integer | Non | 4 | Nombre d'épreuves affichées par groupe |
| `groupsLimit` | integer | Non | 18 | Nombre maximum de groupes par page |
| `cursor` | integer | Non | 0 | Position de pagination (0 pour la première page) |
| `paginationState` | string | Non | - | État encodé (fourni automatiquement dans `nextPageParams`) |
| `lastDocId` | string | Non | - | ID du dernier document (fourni automatiquement) |

### 📤 **Structure de Réponse**

```json
{
  "success": true,
  "items": [
    {
      "id": "firebase_schoolName_timestamp_random",
      "groupBy": ["schoolName"],
      "groupKey": "ISSTAG",
      "groupFields": {
        "schoolName": "ISSTAG"
      },
      "epreuves": [
        {
          "id": "abc123",
          "titre": "Épreuve ISSTAG 10",
          "matiere": "Mathématiques",
          "niveau": "L1",
          // ... autres champs épreuve
        },
        // ... 3 autres épreuves (itemsPerGroup=4)
        null,  // Remplissage si moins de 4 épreuves
        null
      ],
      "_meta": {
        "currentOffset": 0,
        "totalInGroup": 18,
        "remainingAfterThis": 14,
        "horizontalPagination": {
          "hasMore": true,
          "nextCursor": 4
        }
      }
    },
    // ... autres groupes (jusqu'à groupsLimit)
  ],
  "pagination": {
    "cursor": 0,
    "nextCursor": 11,
    "hasMore": true,
    "totalAvailable": 55
  },
  "nextPageParams": {
    "cursor": 11,
    "paginationState": "eyJyb3VuZCI6MSwiZ3JvdXBPZmZzZXRzIjp7Ik...",
    "lastDocId": "xyz789",
    "groupBy": "schoolName",
    "itemsPerGroup": 4,
    "groupsLimit": 4
  },
  "source": "firebase"
}
```

### 🔄 **Workflow de Pagination**

```javascript
// Page 1 (première page, pas de lastDocId)
GET /api/epreuves?cursor=0&groupBy=schoolName&itemsPerGroup=4&groupsLimit=4

// Page 2 - Utiliser TOUS les paramètres de nextPageParams
GET /api/epreuves?cursor=11&groupBy=schoolName&itemsPerGroup=4&groupsLimit=4&paginationState=eyJyb3VuZ...&lastDocId=xyz789

// Page 3 - Continuer avec les nouveaux nextPageParams
GET /api/epreuves?cursor=20&groupBy=schoolName&itemsPerGroup=4&groupsLimit=4&paginationState=eyJyb3Vu...&lastDocId=abc456

// Continuer jusqu'à hasMore=false
```

### ⚙️ **Comportement Spécial**

- **Pas de duplication** : Les groupes ne se répètent jamais entre les pages
- **Dernière page** : Si Firebase n'a plus de documents (`hasMore=false`), **tous les groupes restants** sont affichés (même si > `groupsLimit`)
- **Multi-critères** : Support de groupes combinés (ex: `groupBy=schoolName,niveau` → groupes "ISSTAG|L1", "ESSTIC|L2", etc.)

---

## Pagination Horizontale (Par Groupe)

### 📌 **Cas d'usage**
- Bouton "Voir plus d'épreuves" pour un groupe spécifique
- Récupérer les épreuves suivantes d'un groupe tronqué
- Navigation exhaustive dans toutes les épreuves d'un groupe

### 🔧 **Paramètres Requis**

| Paramètre | Type | Requis | Défaut | Description |
|-----------|------|--------|--------|-------------|
| `groupBy` | string | ✅ Oui | - | Champ(s) de regroupement |
| **Filtre du groupe** | string | ✅ Oui | - | `schoolName=ISSTAG` ou `niveau=L1` selon `groupBy` |
| `groupOffset` | integer | ✅ Oui | 0 | Offset au sein du groupe (0, 4, 8, 12, ...) |
| `itemsPerGroup` | integer | Non | 4 | Nombre d'épreuves à récupérer |

### 📤 **Structure de Réponse**

```json
{
  "success": true,
  "items": [
    {
      "id": "firebase_schoolName_timestamp_random",
      "groupBy": ["schoolName"],
      "groupKey": "ISSTAG",
      "groupFields": {
        "schoolName": "ISSTAG"
      },
      "epreuves": [
        // 4 épreuves suivantes du groupe
        { "id": "def456", "titre": "Épreuve ISSTAG 6", ... },
        { "id": "ghi789", "titre": "Épreuve ISSTAG 5", ... },
        { "id": "jkl012", "titre": "Épreuve ISSTAG 4", ... },
        { "id": "mno345", "titre": "Épreuve ISSTAG 3", ... }
      ],
      "_meta": {
        "currentOffset": 4,
        "totalInGroup": 18,
        "remainingAfterThis": 10,
        "horizontalPagination": {
          "hasMore": true,
          "nextCursor": 8
        }
      }
    }
  ],
  "pagination": {
    "cursor": 4,
    "nextCursor": 8,
    "hasMore": true
  }
}
```

### 🔄 **Workflow de Pagination**

```javascript
// H1 - Premières épreuves (0-3)
GET /api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=0
// → hasMore: true, nextCursor: 4

// H2 - Épreuves suivantes (4-7)
GET /api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=4
// → hasMore: true, nextCursor: 8

// H3 - Épreuves suivantes (8-11)
GET /api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=8
// → hasMore: true, nextCursor: 12

// H4 - Dernières épreuves (12-15)
GET /api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=12
// → hasMore: false, nextCursor: null
```

---

## Paramètres de Requête

### 🎯 **Paramètres de Regroupement**

| Paramètre | Description | Exemple |
|-----------|-------------|---------|
| `groupBy` | Champ(s) de regroupement (séparés par virgule) | `schoolName`, `niveau`, `schoolName,niveau` |
| `itemsPerGroup` | Nombre d'épreuves par groupe | `4` (défaut) |
| `groupsLimit` | Nombre de groupes par page (pagination globale) | `18` (défaut) |

### 🔍 **Paramètres de Filtrage**

| Paramètre | Description | Exemple |
|-----------|-------------|---------|
| `schoolName` | Filtrer par école | `ISSTAG`, `ESSTIC` |
| `niveau` | Filtrer par niveau | `L1`, `L2`, `M1` |
| `matiere` | Filtrer par matière | `Mathématiques` |
| `categorie` | Filtrer par catégorie | `Examen`, `TD` |
| `annee` | Filtrer par année | `2024` |
| `status` | Statut | `active` (défaut), `archived` |

### 📄 **Paramètres de Pagination**

| Paramètre | Description | Usage |
|-----------|-------------|-------|
| `cursor` | Position de pagination globale | Fourni dans `nextPageParams` |
| `groupOffset` | Offset au sein d'un groupe (pagination horizontale) | `0`, `4`, `8`, ... |
| `paginationState` | État encodé (base64) | Fourni dans `nextPageParams` |
| `lastDocId` | ID du dernier document Firebase | Fourni dans `nextPageParams` |

---

## Structure de Réponse

### 🔸 **Métadonnées de Groupe (`_meta`)**

```json
{
  "currentOffset": 4,           // Offset actuel dans le groupe
  "totalInGroup": 18,           // Total d'épreuves dans le groupe
  "remainingAfterThis": 10,     // Nombre restant après cette page
  "horizontalPagination": {
    "hasMore": true,            // Indique s'il reste des épreuves
    "nextCursor": 8             // Prochain groupOffset à utiliser
  }
}
```

### 🔸 **Métadonnées de Pagination (`pagination`)**

```json
{
  "cursor": 0,                  // Cursor actuel
  "nextCursor": 11,             // Cursor pour la page suivante
  "hasMore": true,              // Indique s'il y a une page suivante
  "totalAvailable": 55          // Total d'épreuves disponibles
}
```

### 🔸 **Paramètres de Page Suivante (`nextPageParams`)**

```json
{
  "cursor": 11,
  "paginationState": "eyJyb3VuZCI6MSwiZ3JvdXBPZmZzZXRzIjp7Ik...",
  "lastDocId": "xyz789",
  "groupBy": "schoolName",
  "itemsPerGroup": 4,
  "groupsLimit": 4
}
```

**Usage** : Passer **tous ces paramètres** à la requête suivante pour la pagination globale.

---

## Exemples Complets

### 📋 **Exemple 1 : Pagination Globale Simple**

```bash
# Page 1 - Liste de toutes les écoles (4 groupes)
curl "http://localhost:3000/api/epreuves?cursor=0&groupBy=schoolName&itemsPerGroup=4&groupsLimit=4"

# Réponse :
{
  "items": [
    { "groupKey": "ENSP", "epreuves": [...2 épreuves...], "_meta": { "totalInGroup": 2 } },
    { "groupKey": "ESSTIC", "epreuves": [...4 épreuves...], "_meta": { "totalInGroup": 6, "horizontalPagination": { "hasMore": true } } },
    { "groupKey": "FASA", "epreuves": [...1 épreuve...], "_meta": { "totalInGroup": 1 } },
    { "groupKey": "ISSTAG", "epreuves": [...4 épreuves...], "_meta": { "totalInGroup": 18, "horizontalPagination": { "hasMore": true } } }
  ],
  "pagination": { "hasMore": true, "nextCursor": 11 },
  "nextPageParams": { "cursor": 11, "paginationState": "...", "lastDocId": "..." }
}

# Page 2 - 4 groupes suivants (IMPORTANT : passer paginationState ET lastDocId)
curl "http://localhost:3000/api/epreuves?cursor=11&groupBy=schoolName&itemsPerGroup=4&groupsLimit=4&paginationState=eyJyb3VuZCI6MSwiZ3JvdXBPZmZzZXRzIjp7IkVOU1AiOjIsIkVTU1RJQyI6NH19&lastDocId=doqqKZqcuZ4CN5NIW7Xx"

# Page 3 - Utiliser les NOUVEAUX nextPageParams de Page 2
curl "http://localhost:3000/api/epreuves?cursor=20&groupBy=schoolName&itemsPerGroup=4&groupsLimit=4&paginationState=eyJyb3VuZCI6MiwiZ3JvdXBPZmZzZXRzIjp7Ik...&lastDocId=TXQ0UL5SW76RxTUWNL0E"
```

### 📋 **Exemple 2 : Pagination Horizontale sur ISSTAG**

```bash
# Scénario : L'utilisateur clique sur "Voir plus" pour ISSTAG

# H1 - Premières 4 épreuves
curl "http://localhost:3000/api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=0"
# Réponse : hasMore: true, nextCursor: 4

# H2 - 4 épreuves suivantes
curl "http://localhost:3000/api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=4"
# Réponse : hasMore: true, nextCursor: 8

# H3 - 4 épreuves suivantes
curl "http://localhost:3000/api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=8"
# Réponse : hasMore: true, nextCursor: 12

# H4 - Dernières épreuves
curl "http://localhost:3000/api/epreuves?groupBy=schoolName&schoolName=ISSTAG&itemsPerGroup=4&groupOffset=12"
# Réponse : hasMore: false, nextCursor: null (fin)
```

### 📋 **Exemple 3 : Groupes Multi-Critères**

```bash
# Regrouper par école ET niveau
curl "http://localhost:3000/api/epreuves?cursor=0&groupBy=schoolName,niveau&itemsPerGroup=4&groupsLimit=4"

# Réponse : groupes combinés
{
  "items": [
    { "groupKey": "ENSP|L2", "groupFields": { "schoolName": "ENSP", "niveau": "L2" } },
    { "groupKey": "ESSTIC|L1", "groupFields": { "schoolName": "ESSTIC", "niveau": "L1" } },
    { "groupKey": "ISSTAG|DENT-3", "groupFields": { "schoolName": "ISSTAG", "niveau": "DENT-3" } }
  ]
}

# Pagination horizontale sur un groupe combiné
curl "http://localhost:3000/api/epreuves?groupBy=schoolName,niveau&schoolName=ESSTIC&niveau=L1&itemsPerGroup=4&groupOffset=4"
```

---

## 💡 **Bonnes Pratiques**

### ✅ **DO - À faire**

1. **Utiliser `nextPageParams`** : Passer **tous les paramètres** fournis dans `nextPageParams` pour la page suivante
2. **Vérifier `hasMore`** : Arrêter la pagination quand `hasMore: false`
3. **Utiliser `horizontalPagination.nextCursor`** : Pour la pagination horizontale, utiliser la valeur de `nextCursor`
4. **Gérer `null`** : Les tableaux `epreuves` peuvent contenir des `null` (remplissage), les filtrer côté client

### ❌ **DON'T - À éviter**

1. ❌ **Ne pas paginer manuellement** : Ne pas calculer cursor/offset manuellement, utiliser les valeurs fournies
2. ❌ **Ne pas omettre `paginationState`** : Sans lui, vous risquez d'avoir des doublons de groupes
3. ❌ **Ne pas mélanger les modes** : Pagination globale (cursor) et horizontale (groupOffset) sont distinctes

---

## 🔧 **Troubleshooting**

### ❓ **Groupes manquants**
- Vérifier que `paginationState` est bien passé
- Continuer la pagination jusqu'à `hasMore: false`

### ❓ **Groupes dupliqués**
- Passer le `paginationState` dans chaque requête

### ❓ **Pagination horizontale ne fonctionne pas**
- Vérifier que le filtre du groupe est correct (ex: `schoolName=ISSTAG`)
- Vérifier que `groupBy` correspond au filtre

---

## 📞 **Support**

Pour toute question ou problème :
- Consulter le Swagger : `http://localhost:3000/api-docs`
- Vérifier les logs serveur pour le débogage
- Contacter l'équipe backend

---

**Dernière mise à jour** : 2025-10-22
**Version API** : 1.0.0
