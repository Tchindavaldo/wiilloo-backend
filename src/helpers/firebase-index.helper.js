/**
 * Module de gestion des index composites Firebase pour le regroupement dynamique
 * 
 * Ce module gère les index nécessaires pour différentes combinaisons de groupBy
 * afin d'éviter les duplications lors de la pagination.
 */

/**
 * Map des index composites requis pour chaque type de groupBy
 * Format: groupBy -> {fields: [{name, direction}], description}
 */
const REQUIRED_INDEXES = {
  'schoolName': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'schoolName', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par école'
  },
  'classe': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'classe', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par classe'
  },
  'niveau': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'niveau', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par niveau'
  },
  'annee': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'annee', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par année'
  },
  'matiere': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'matiere', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par matière'
  },
  'schoolName,classe': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'schoolName', direction: 'asc' },
      { name: 'classe', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par école et classe'
  },
  'schoolName,niveau': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'schoolName', direction: 'asc' },
      { name: 'niveau', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par école et niveau'
  },
  'schoolName,annee': {
    fields: [
      { name: 'status', direction: 'asc' },
      { name: 'schoolName', direction: 'asc' },
      { name: 'annee', direction: 'asc' },
      { name: 'createdAt', direction: 'desc' }
    ],
    description: 'Index pour regroupement par école et année'
  }
};

/**
 * Construit la requête de tri composite pour Firebase en fonction du groupBy
 * @param {Object} query - Requête Firebase Firestore
 * @param {string} groupBy - Champs de regroupement séparés par virgule (ex: 'schoolName,classe')
 * @param {string} status - Statut à filtrer (optionnel)
 * @returns {Object} - Requête avec orderBy appliqués
 */
function applyCompositeSort(query, groupBy, status = null) {
  if (!groupBy || groupBy.trim() === '') {
    // Pas de regroupement, tri simple par date
    return query.orderBy('createdAt', 'desc');
  }
  
  const indexConfig = REQUIRED_INDEXES[groupBy];
  
  if (!indexConfig) {
    console.warn(`⚠️ Aucun index prédéfini pour groupBy="${groupBy}". Utilisation du tri par défaut.`);
    return query.orderBy('createdAt', 'desc');
  }
  
  console.log(`✅ Application du tri composite pour groupBy="${groupBy}"`);
  console.log(`📋 Index Firebase requis: ${indexConfig.description}`);
  
  // Appliquer les orderBy dans l'ordre défini par l'index
  indexConfig.fields.forEach(field => {
    // Skip le champ status car il est déjà appliqué comme where clause
    if (field.name !== 'status') {
      query = query.orderBy(field.name, field.direction);
    }
  });
  
  return query;
}

/**
 * Génère le lien Firebase Console pour créer l'index manquant
 * @param {string} groupBy - Champs de regroupement
 * @param {string} projectId - ID du projet Firebase
 * @returns {string|null} - URL ou null si pas d'index défini
 */
function getIndexCreationLink(groupBy, projectId) {
  const indexConfig = REQUIRED_INDEXES[groupBy];
  if (!indexConfig) return null;
  
  // Note: Le lien exact sera fourni par Firebase lors de l'erreur FAILED_PRECONDITION
  return `https://console.firebase.google.com/project/${projectId}/firestore/indexes`;
}

/**
 * Vérifie si un index est requis pour le groupBy donné
 * @param {string} groupBy - Champs de regroupement
 * @returns {boolean}
 */
function isIndexRequired(groupBy) {
  return groupBy && groupBy.trim() !== '' && REQUIRED_INDEXES.hasOwnProperty(groupBy);
}

/**
 * Obtient la liste des champs de regroupement à partir de la chaîne groupBy
 * @param {string} groupBy - Champs séparés par virgule
 * @returns {Array<string>} - Liste des champs
 */
function getGroupFields(groupBy) {
  if (!groupBy || groupBy.trim() === '') {
    return [];
  }
  return groupBy.split(',').map(field => field.trim()).filter(field => field !== '');
}

/**
 * Génère la documentation pour l'index requis
 * @param {string} groupBy - Champs de regroupement
 * @returns {string} - Documentation formatée
 */
function getIndexDocumentation(groupBy) {
  const indexConfig = REQUIRED_INDEXES[groupBy];
  if (!indexConfig) {
    return `Aucun index prédéfini pour groupBy="${groupBy}"`;
  }
  
  const fieldsDoc = indexConfig.fields.map(f => 
    `  - ${f.name}: ${f.direction.toUpperCase()}`
  ).join('\n');
  
  return `
Index composite requis pour groupBy="${groupBy}"
${indexConfig.description}

Champs :
${fieldsDoc}

Collection : epreuves
Query scope : Collection

Créez cet index via :
1. Console Firebase > Firestore > Indexes
2. Ou attendez l'erreur Firebase qui fournira un lien direct
`;
}

module.exports = {
  REQUIRED_INDEXES,
  applyCompositeSort,
  getIndexCreationLink,
  isIndexRequired,
  getGroupFields,
  getIndexDocumentation
};
