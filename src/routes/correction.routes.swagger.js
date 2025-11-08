/**
 * @swagger
 * /api/corrections:
 *   get:
 *     summary: Récupérer toutes les corrections avec pagination
 *     tags: [Corrections]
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
 *           enum: [date_asc, date_desc, titre_asc, titre_desc]
 *           default: date_desc
 *         description: Critère de tri
 *       - in: query
 *         name: epreuveId
 *         schema:
 *           type: string
 *         description: Filtrer par ID d'épreuve
 *       - in: query
 *         name: qualityLevel
 *         schema:
 *           type: string
 *           enum: [standard, premium, expert]
 *         description: Filtrer par niveau de qualité
 *       - in: query
 *         name: correcteurId
 *         schema:
 *           type: string
 *         description: Filtrer par ID de correcteur
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Recherche textuelle dans titre et commentaire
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
 *         description: Statut de la correction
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
 *     responses:
 *       200:
 *         description: Liste des corrections avec pagination
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/PaginationResponse'
 *                 - type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Correction'
 *       500:
 *         description: Erreur serveur
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   post:
 *     summary: Créer une nouvelle correction
 *     tags: [Corrections]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titre, epreuveId, annee, createdBy, correcteur]
 *             properties:
 *               titre:
 *                 type: string
 *                 example: "Correction - Examen Math"
 *               epreuveId:
 *                 type: string
 *                 example: "epreuve123"
 *               commentaire:
 *                 type: string
 *                 example: "Correction détaillée avec explications"
 *               qualityLevel:
 *                 type: string
 *                 enum: [standard, premium, expert]
 *                 default: standard
 *                 example: "premium"
 *               annee:
 *                 type: integer
 *                 example: 2024
 *               correcteur:
 *                 $ref: '#/components/schemas/Correcteur'
 *               createdBy:
 *                 type: string
 *                 example: "prof123"
 *               status:
 *                 type: string
 *                 enum: [active, archived]
 *                 default: active
 *     responses:
 *       201:
 *         description: Correction créée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Correction'
 *                 message:
 *                   type: string
 *                   example: "Correction créée avec succès"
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
 * /api/corrections/{id}:
 *   get:
 *     summary: Récupérer une correction par son ID
 *     tags: [Corrections]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la correction
 *     responses:
 *       200:
 *         description: Correction trouvée
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Correction'
 *       404:
 *         description: Correction non trouvée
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
 *     summary: Mettre à jour une correction
 *     tags: [Corrections]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la correction
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titre:
 *                 type: string
 *               commentaire:
 *                 type: string
 *               qualityLevel:
 *                 type: string
 *                 enum: [standard, premium, expert]
 *               annee:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [active, archived]
 *     responses:
 *       200:
 *         description: Correction mise à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/Correction'
 *                 message:
 *                   type: string
 *                   example: "Correction mise à jour avec succès"
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Correction non trouvée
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
 *     summary: Supprimer une correction
 *     tags: [Corrections]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la correction
 *     responses:
 *       200:
 *         description: Correction supprimée avec succès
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
 *                   example: "Correction supprimée avec succès"
 *       404:
 *         description: Correction non trouvée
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
