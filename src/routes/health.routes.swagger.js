/**
 * @swagger
 * tags:
 *   - name: Health
 *     description: Endpoints de vérification de l'état du serveur
 *   - name: Épreuves
 *     description: Gestion des épreuves
 *   - name: Corrections
 *     description: Gestion des corrections
 *   - name: Upload
 *     description: Upload et téléchargement de fichiers
 */

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Vérifier l'état du serveur
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Serveur opérationnel
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "OK"
 *                 message:
 *                   type: string
 *                   example: "Serveur Wiilloo opérationnel"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 uptime:
 *                   type: number
 *                   description: Temps de fonctionnement en secondes
 *                 version:
 *                   type: string
 *                   example: "1.0.0"
 *                 environment:
 *                   type: string
 *                   example: "development"
 */
