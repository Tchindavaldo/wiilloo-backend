/**
 * Contrôleur mère pour les corrections
 * Importe et exporte toutes les fonctions de contrôle
 */

const getCorrections = require('./getCorrections.controller');
const getCorrectionById = require('./getCorrectionById.controller');
const createCorrection = require('./createCorrection.controller');
const updateCorrection = require('./updateCorrection.controller');
const deleteCorrection = require('./deleteCorrection.controller');
const archiveCorrection = require('./archiveCorrection.controller');
const processPayment = require('./payment.controller');
const createCorrectionRequest = require('./correctionRequest.controller');
const paymentAndRequest = require('./paymentAndRequest.controller');

module.exports = {
  getCorrections,
  getCorrectionById,
  createCorrection,
  updateCorrection,
  deleteCorrection,
  archiveCorrection,
  processPayment,
  createCorrectionRequest,
  paymentAndRequest,
};
