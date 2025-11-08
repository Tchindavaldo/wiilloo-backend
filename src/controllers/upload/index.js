/**
 * Contrôleur mère pour l'upload
 * Importe et exporte toutes les fonctions de contrôle
 */

module.exports = {
  uploadFile: require('./uploadFile.controller'),
  uploadFileFromBase64: require('./uploadFileFromBase64.controller'),
  downloadFile: require('./downloadFile.controller'),
};
