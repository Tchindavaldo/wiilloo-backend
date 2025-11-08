/**
 * Contrôleur mère pour les épreuves
 * Importe et exporte toutes les fonctions de contrôle
 */

module.exports = {
  getEpreuves: require('./getEpreuves.controller'),
  getEpreuveById: require('./getEpreuveById.controller'),
  createEpreuve: require('./createEpreuve.controller'),
  updateEpreuve: require('./updateEpreuve.controller'),
  deleteEpreuve: require('./deleteEpreuve.controller'),
  archiveEpreuve: require('./archiveEpreuve.controller'),
};
