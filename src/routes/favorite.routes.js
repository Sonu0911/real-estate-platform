const express = require('express');
const {
  addToFavorites,
  getFavorites,
  removeFromFavorites,
  checkFavorite
} = require('../controllers/favorite.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/roleCheck.middleware');

const router = express.Router();

/**
 * @swagger
 * /api/favorites:
 *   get:
 *     summary: Get all favorite properties
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', protect, authorize('buyer'), getFavorites);

/**
 * @swagger
 * /api/favorites/{propertyId}:
 *   post:
 *     summary: Add property to favorites
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:propertyId', protect, authorize('buyer'), addToFavorites);

/**
 * @swagger
 * /api/favorites/check/{propertyId}:
 *   get:
 *     summary: Check if property is in favorites
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 */
router.get('/check/:propertyId', protect, authorize('buyer'), checkFavorite);

/**
 * @swagger
 * /api/favorites/{propertyId}:
 *   delete:
 *     summary: Remove property from favorites
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:propertyId', protect, authorize('buyer'), removeFromFavorites);

module.exports = router;