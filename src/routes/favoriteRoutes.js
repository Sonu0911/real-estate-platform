// src/routes/favoriteRoutes.js - Favorite routes

const express = require('express');
const router = express.Router();
const {
  addFavorite,
  getMyFavorites,
  removeFavorite
} = require('../controllers/favoriteController');
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/roleCheck');
const validate = require('../middlewares/validate');
const { favoriteSchema } = require('../utils/validation');
/**
 * @swagger
 * /api/favorites:
 *   post:
 *     summary: Add property to favorites (Buyer only)
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - propertyId
 *             properties:
 *               propertyId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Property added to favorites
 */
router.post('/', protect, authorize('buyer'), validate(favoriteSchema), addFavorite);
/**
 * @swagger
 * /api/favorites:
 *   get:
 *     summary: Get user's favorite properties
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Favorites fetched successfully
 */
router.get('/', protect, authorize('buyer'), getMyFavorites);

/**
 * @swagger
 * /api/favorites/{propertyId}:
 *   delete:
 *     summary: Remove property from favorites
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Property removed from favorites
 */
router.delete('/:propertyId', protect, authorize('buyer'), removeFavorite);

module.exports = router;