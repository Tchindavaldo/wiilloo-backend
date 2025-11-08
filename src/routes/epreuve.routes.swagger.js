/**
 * @swagger
 * /api/epreuves:
 *   get:
 *     summary: Récupérer toutes les épreuves avec pagination
 *     tags: [Épreuves]
 *     parameters:
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Position du curseur pour la pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 18
 *         description: Nombre d'éléments par page
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [date_asc, date_desc, titre_asc, titre_desc, duree_asc, duree_desc, niveau_asc, niveau_desc]
 *           default: date_desc
 *         description: Critère de tri
 *       - in: query
 *         name: matiere
 *         schema:
 *           type: string
 *         description: Filtrer par matière
 *       - in: query
 *         name: niveau
 *         schema:
 *           type: string
 *         description: Filtrer par niveau
 *       - in: query
 *         name: categorie
 *         schema:
 *           type: string
 *         description: Filtrer par catégorie
 *       - in: query
 *         name: annee
 *         schema:
 *           type: integer
 *         description: Filtrer par année scolaire
 *       - in: query
 *         name: schoolName
 *         schema:
 *           type: string
 *         description: Filtrer par nom d'école
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Recherche textuelle dans titre, description, matière, niveau, catégorie
 *       - in: query
 *         name: createdBy
 *         schema:
 *           type: string
 *         description: Filtrer par créateur
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, archived]
 *           default: active
 *         description: Statut de l'épreuve
 *       - in: query
 *         name: lastDocId
 *         schema:
 *           type: string
 *         description: ID du dernier document (pour pagination)
 *       - in: query
 *         name: lastDocData
 *         schema:
 *           type: string
 *         description: Données du dernier document (pour pagination)
 *       - in: query
 *         name: groupBy
 *         schema:
 *           type: string
 *         description: Champ(s) par lequel regrouper les résultats (ex. schoolName, matiere, schoolName,matiere)
 *         example: schoolName
 *       - in: query
 *         name: itemsPerGroup
 *         schema:
 *           type: integer
 *           default: 4
 *         description: Nombre d'éléments par groupe (utilisé avec groupBy)
 *       - in: query
 *         name: groupsLimit
 *         schema:
 *           type: integer
 *           default: 18
 *         description: Nombre maximum de groupes à retourner (utilisé avec groupBy)
 *       - in: query
 *         name: groupOffset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Offset au sein d'un groupe spécifique (pagination horizontale). Permet de récupérer les épreuves suivantes d'un groupe. Utiliser avec groupBy + filtre (ex. schoolName)
 *         example: 4
 *       - in: query
 *         name: paginationState
 *         schema:
 *           type: string
 *         description: État de pagination encodé (base64) pour continuer la pagination. Automatiquement fourni dans nextPageParams de la réponse précédente
 *         example: eyJyb3VuZCI6MCwiZ3JvdXBPZmZzZXRzIjp7IklTU1RBRyI6NH19
 *     responses:
 *       200:
 *         description: Liste des épreuves avec pagination (structure plate ou groupée selon paramètre groupBy)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 items:
 *                   type: array
 *                   description: "Tableau de groupes (si groupBy spécifié) ou d'épreuves (sinon)"
 *                   items:
 *                     oneOf:
 *                       - type: object
 *                         description: "Groupe d'épreuves (quand groupBy est utilisé)"
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: "firebase_schoolName_1234567890_abcdef"
 *                           groupBy:
 *                             type: array
 *                             description: "Liste des champs de regroupement"
 *                             items:
 *                               type: string
 *                             example: ["schoolName"]
 *                           groupKey:
 *                             type: string
 *                             description: "Clé du groupe (valeur des champs de regroupement)"
 *                             example: "ISSTAG"
 *                           groupFields:
 *                             type: object
 *                             description: "Valeurs des champs de regroupement"
 *                             example: {"schoolName": "ISSTAG"}
 *                           epreuves:
 *                             type: array
 *                             items:
 *                               $ref: '#/components/schemas/Epreuve'
 *                           _meta:
 *                             type: object
 *                             description: "Métadonnées du groupe"
 *                             properties:
 *                               currentOffset:
 *                                 type: integer
 *                                 description: "Offset actuel dans ce groupe"
 *                                 example: 0
 *                               totalInGroup:
 *                                 type: integer
 *                                 description: "Nombre total d'épreuves dans ce groupe"
 *                                 example: 18
 *                               remainingAfterThis:
 *                                 type: integer
 *                                 description: "Nombre d'épreuves restantes après cette page"
 *                                 example: 14
 *                               horizontalPagination:
 *                                 type: object
 *                                 description: "Info de pagination horizontale (pour récupérer les épreuves suivantes de ce groupe)"
 *                                 properties:
 *                                   hasMore:
 *                                     type: boolean
 *                                     description: "Indique s'il reste des épreuves à récupérer pour ce groupe"
 *                                     example: true
 *                                   nextCursor:
 *                                     type: integer
 *                                     nullable: true
 *                                     description: "Prochain groupOffset à utiliser pour récupérer les épreuves suivantes (null si plus d'épreuves)"
 *                                     example: 4
 *                       - $ref: '#/components/schemas/Epreuve'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     cursor:
 *                       type: integer
 *                       example: 0
 *                     nextCursor:
 *                       type: integer
 *                       nullable: true
 *                       example: 12
 *                     limit:
 *                       type: integer
 *                       example: 12
 *                     hasMore:
 *                       type: boolean
 *                       example: false
 *                     totalAvailable:
 *                       type: integer
 *                       example: 1
 *                 lastDoc:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     lastDocId:
 *                       type: string
 *                     lastDocData:
 *                       type: string
 *                 nextPageParams:
 *                   type: object
 *                   nullable: true
 *                   description: "Paramètres pour la page suivante (pagination globale). Passer ces paramètres à la requête suivante pour continuer la pagination."
 *                   properties:
 *                     cursor:
 *                       type: integer
 *                       example: 11
 *                     paginationState:
 *                       type: string
 *                       description: "État de pagination encodé (base64)"
 *                       example: "eyJyb3VuZCI6MCwiZ3JvdXBPZmZzZXRzIjp7IklTU1RBRyI6NH19"
 *                     lastDocId:
 *                       type: string
 *                       example: "abc123xyz"
 *                     groupBy:
 *                       type: string
 *                       example: "schoolName"
 *                     itemsPerGroup:
 *                       type: integer
 *                       example: 4
 *                     groupsLimit:
 *                       type: integer
 *                       example: 4
 *                 source:
 *                   type: string
 *                   example: "firebase"
 *             examples:
 *               grouped:
 *                 summary: "Réponse avec groupement (groupBy=schoolName)"
 *                 value:
 *                   success: true
 *                   items:
 *                     - id: "firebase_all_1760747504084_jdgbdrdl"
 *                       epreuves:
 *                         - id: "psB2w8NMCO4v6R9zEHnh"
 *                           titre: "cc onde electromagnetique"
 *                           matiere: "Physique-Chimie"
 *                           niveau: "4ème"
 *                           categorie: "Examen"
 *                           schoolName: "UDM"
 *                           annee: 2024
 *                           downloadCount: 0
 *                           corrections: []
 *                   pagination:
 *                     cursor: 0
 *                     nextCursor: null
 *                     limit: 12
 *                     hasMore: false
 *                     totalAvailable: 1
 *                   source: "firebase"
 *               flat:
 *                 summary: "Réponse sans groupement (mode standard)"
 *                 value:
 *                   success: true
 *                   items:
 *                     - id: "psB2w8NMCO4v6R9zEHnh"
 *                       titre: "cc onde electromagnetique"
 *                       matiere: "Physique-Chimie"
 *                       niveau: "4ème"
 *                       categorie: "Examen"
 *                       schoolName: "UDM"
 *                       annee: 2024
 *                       downloadCount: 0
 *                       corrections: []
 *                   pagination:
 *                     cursor: 0
 *                     nextCursor: null
 *                     limit: 12
 *                     hasMore: false
 *                     totalAvailable: 1
 *                   source: "firebase"
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   post:
 *     summary: Créer une nouvelle épreuve
 *     tags: [Épreuves]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titre, matiere, niveau, categorie, schoolName, annee, createdBy]
 *             properties:
 *               titre:
 *                 type: string
 *                 example: "Examen de Mathématiques"
 *               description:
 *                 type: string
 *                 example: "Examen final de mathématiques pour les terminales"
 *               matiere:
 *                 type: string
 *                 example: "Mathématiques"
 *               niveau:
 *                 type: string
 *                 example: "Terminale"
 *               categorie:
 *                 type: string
 *                 example: "Examen Final"
 *               duree:
 *                 type: integer
 *                 example: 180
 *               bareme:
 *                 type: string
 *                 example: "20 points"
 *               schoolName:
 *                 type: string
 *                 example: "Lycée Victor Hugo"
 *               annee:
 *                 type: integer
 *                 example: 2024
 *               createdBy:
 *                 type: string
 *                 example: "prof123"
 *               status:
 *                 type: string
 *                 enum: [active, archived]
 *                 default: active
 *     responses:
 *       201:
 *         description: Épreuve créée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Epreuve'
 *                 message:
 *                   type: string
 *                   example: "Épreuve créée avec succès"
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/epreuves/{id}:
 *   get:
 *     summary: Récupérer une épreuve par son ID
 *     tags: [Épreuves]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'épreuve
 *     responses:
 *       200:
 *         description: Épreuve trouvée
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Epreuve'
 *       404:
 *         description: Épreuve non trouvée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   put:
 *     summary: Mettre à jour une épreuve
 *     tags: [Épreuves]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'épreuve
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titre:
 *                 type: string
 *               description:
 *                 type: string
 *               matiere:
 *                 type: string
 *               niveau:
 *                 type: string
 *               categorie:
 *                 type: string
 *               duree:
 *                 type: integer
 *               bareme:
 *                 type: string
 *               schoolName:
 *                 type: string
 *               annee:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [active, archived]
 *     responses:
 *       200:
 *         description: Épreuve mise à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Epreuve'
 *                 message:
 *                   type: string
 *                   example: "Épreuve mise à jour avec succès"
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Épreuve non trouvée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   delete:
 *     summary: Supprimer une épreuve
 *     tags: [Épreuves]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de l'épreuve
 *     responses:
 *       200:
 *         description: Épreuve supprimée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Épreuve supprimée avec succès"
 *       404:
 *         description: Épreuve non trouvée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
