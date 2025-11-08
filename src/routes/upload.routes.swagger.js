/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Uploader un fichier vers Google Drive
 *     tags: [Upload]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file, schoolName, epreuveId, folderType]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Fichier à uploader
 *               schoolName:
 *                 type: string
 *                 example: "Lycée Victor Hugo"
 *                 description: Nom de l'école
 *               epreuveId:
 *                 type: string
 *                 example: "epreuve123"
 *                 description: ID de l'épreuve
 *               folderType:
 *                 type: string
 *                 enum: [exercice, correction]
 *                 example: "exercice"
 *                 description: Type de dossier (exercice ou correction)
 *               correctionId:
 *                 type: string
 *                 example: "correction456"
 *                 description: ID de la correction (obligatoire si folderType = correction)
 *     responses:
 *       200:
 *         description: Fichier uploadé avec succès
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
 *                   example: "Fichier uploadé avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/Fichier'
 *       400:
 *         description: Paramètres manquants ou invalides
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
 * /api/upload/base64:
 *   post:
 *     summary: Uploader un fichier en base64 vers Google Drive
 *     tags: [Upload]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fileData, fileName, schoolName, epreuveId, folderType]
 *             properties:
 *               fileData:
 *                 type: string
 *                 example: "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwo..."
 *                 description: Données du fichier en base64 avec préfixe data:type;base64,
 *               fileName:
 *                 type: string
 *                 example: "examen.pdf"
 *                 description: Nom du fichier
 *               schoolName:
 *                 type: string
 *                 example: "Lycée Victor Hugo"
 *                 description: Nom de l'école
 *               epreuveId:
 *                 type: string
 *                 example: "epreuve123"
 *                 description: ID de l'épreuve
 *               folderType:
 *                 type: string
 *                 enum: [exercice, correction]
 *                 example: "exercice"
 *                 description: Type de dossier (exercice ou correction)
 *               correctionId:
 *                 type: string
 *                 example: "correction456"
 *                 description: ID de la correction (obligatoire si folderType = correction)
 *     responses:
 *       200:
 *         description: Fichier uploadé avec succès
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
 *                   example: "Fichier uploadé avec succès"
 *                 data:
 *                   $ref: '#/components/schemas/Fichier'
 *       400:
 *         description: Paramètres manquants ou invalides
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
 * /api/upload/download/{fileId}:
 *   get:
 *     summary: Télécharger un fichier depuis Google Drive
 *     tags: [Upload]
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du fichier sur Google Drive
 *         example: "1ABC...XYZ"
 *     responses:
 *       200:
 *         description: Fichier téléchargé avec succès
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *         headers:
 *           Content-Disposition:
 *             description: Nom du fichier pour le téléchargement
 *             schema:
 *               type: string
 *               example: 'attachment; filename="examen.pdf"'
 *           Content-Type:
 *             description: Type MIME du fichier
 *             schema:
 *               type: string
 *               example: "application/pdf"
 *           Content-Length:
 *             description: Taille du fichier en octets
 *             schema:
 *               type: integer
 *       400:
 *         description: ID de fichier manquant
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Fichier non trouvé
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
