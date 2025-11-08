const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Wiilloo Backend API',
      version: '1.0.0',
      description: 'API pour la gestion des épreuves et corrections de livres d\'exercices',
      contact: {
        name: 'Wiilloo Team',
        email: 'support@wiilloo.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Serveur de développement'
      }
    ],
    components: {
      schemas: {
        Epreuve: {
          type: 'object',
          required: ['titre', 'matiere', 'niveau', 'categorie', 'schoolName', 'annee', 'createdBy'],
          properties: {
            id: {
              type: 'string',
              description: 'ID unique de l\'épreuve'
            },
            titre: {
              type: 'string',
              description: 'Titre de l\'épreuve',
              example: 'Examen de Mathématiques'
            },
            description: {
              type: 'string',
              description: 'Description de l\'épreuve'
            },
            matiere: {
              type: 'string',
              description: 'Matière de l\'épreuve',
              example: 'Mathématiques'
            },
            niveau: {
              type: 'string',
              description: 'Niveau scolaire',
              example: 'Terminale'
            },
            categorie: {
              type: 'string',
              description: 'Catégorie de l\'épreuve',
              example: 'Examen Final'
            },
            duree: {
              type: 'integer',
              description: 'Durée en minutes',
              example: 180
            },
            bareme: {
              type: 'string',
              description: 'Barème de notation',
              example: '20 points'
            },
            schoolName: {
              type: 'string',
              description: 'Nom de l\'école',
              example: 'Lycée Victor Hugo'
            },
            annee: {
              type: 'integer',
              description: 'Année scolaire',
              example: 2024
            },
            downloadCount: {
              type: 'integer',
              description: 'Nombre de téléchargements'
            },
            fichiers: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Fichier'
              }
            },
            corrections: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/CorrectionRef'
              }
            },
            correctionsCount: {
              type: 'integer',
              description: 'Nombre de corrections disponibles',
              default: 0,
              example: 2
            },
            hasCorrection: {
              type: 'boolean',
              description: 'Indique si l\'épreuve a au moins une correction',
              default: false,
              example: true
            },
            createdBy: {
              type: 'string',
              description: 'ID du créateur'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            },
            status: {
              type: 'string',
              enum: ['active', 'archived'],
              default: 'active'
            }
          }
        },
        Correction: {
          type: 'object',
          required: ['titre', 'epreuveId', 'annee', 'createdBy', 'correcteur'],
          properties: {
            id: {
              type: 'string',
              description: 'ID unique de la correction'
            },
            epreuveId: {
              type: 'string',
              description: 'ID de l\'épreuve associée'
            },
            titre: {
              type: 'string',
              description: 'Titre de la correction',
              example: 'Correction - Examen Math'
            },
            commentaire: {
              type: 'string',
              description: 'Commentaire sur la correction'
            },
            qualityLevel: {
              type: 'string',
              enum: ['standard', 'premium', 'expert'],
              default: 'standard',
              description: 'Niveau de qualité de la correction'
            },
            correcteurId: {
              type: 'string',
              description: 'ID du correcteur'
            },
            annee: {
              type: 'integer',
              description: 'Année scolaire',
              example: 2024
            },
            downloadCount: {
              type: 'integer',
              description: 'Nombre de téléchargements'
            },
            fichiers: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Fichier'
              }
            },
            correcteur: {
              $ref: '#/components/schemas/Correcteur'
            },
            createdBy: {
              type: 'string',
              description: 'ID du créateur'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            },
            status: {
              type: 'string',
              enum: ['active', 'archived'],
              default: 'active'
            }
          }
        },
        Correcteur: {
          type: 'object',
          required: ['nom', 'prenom', 'email'],
          properties: {
            nom: {
              type: 'string',
              description: 'Nom du correcteur',
              example: 'Dupont'
            },
            prenom: {
              type: 'string',
              description: 'Prénom du correcteur',
              example: 'Jean'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email du correcteur',
              example: 'jean.dupont@ecole.fr'
            },
            telephone: {
              type: 'string',
              description: 'Téléphone du correcteur'
            },
            specialite: {
              type: 'string',
              description: 'Spécialité du correcteur',
              example: 'Mathématiques'
            },
            niveau: {
              type: 'string',
              description: 'Niveau d\'enseignement'
            },
            etablissement: {
              type: 'string',
              description: 'Établissement du correcteur'
            }
          }
        },
        Fichier: {
          type: 'object',
          properties: {
            fileId: {
              type: 'string',
              description: 'ID du fichier sur Google Drive'
            },
            fileName: {
              type: 'string',
              description: 'Nom du fichier',
              example: 'examen.pdf'
            },
            fileUrl: {
              type: 'string',
              description: 'URL de visualisation du fichier'
            },
            downloadUrl: {
              type: 'string',
              description: 'URL de téléchargement du fichier'
            },
            mimeType: {
              type: 'string',
              description: 'Type MIME du fichier',
              example: 'application/pdf'
            },
            size: {
              type: 'integer',
              description: 'Taille du fichier en octets'
            },
            uploadedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        CorrectionRef: {
          type: 'object',
          properties: {
            correctionId: {
              type: 'string',
              description: 'ID de la correction'
            },
            qualityLevel: {
              type: 'string',
              enum: ['standard', 'premium', 'expert'],
              description: 'Niveau de qualité'
            }
          }
        },
        PaginationResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean'
            },
            items: {
              type: 'array',
              items: {}
            },
            pagination: {
              type: 'object',
              properties: {
                cursor: {
                  type: 'integer'
                },
                nextCursor: {
                  type: 'integer'
                },
                limit: {
                  type: 'integer'
                },
                hasMore: {
                  type: 'boolean'
                }
              }
            },
            lastDoc: {
              type: 'object',
              properties: {
                id: {
                  type: 'string'
                },
                lastDocId: {
                  type: 'string'
                },
                lastDocData: {
                  type: 'string'
                }
              }
            },
            nextPageParams: {
              type: 'object'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Message d\'erreur'
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.swagger.js', './src/routes/gemini.routes.js'], // Chemins vers les fichiers contenant les annotations
};

const specs = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  specs
};
