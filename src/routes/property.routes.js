const express = require('express');
const { body } = require('express-validator');
const {
  createProperty,
  getAllProperties,
  getPropertyById,
  getMyProperties,
  updateProperty,
  deleteProperty,
  getPropertyStats
} = require('../controllers/property.controller');
const { protect, optionalAuth } = require('../middlewares/auth.middleware');
const { authorize, checkSellerPaidStatus, checkSellerApproved } = require('../middlewares/roleCheck.middleware');
const { uploadPropertyMedia, handleUploadError } = require('../middlewares/upload.middleware');

const router = express.Router();

/**
 * @swagger
 * /api/properties:
 *   post:
 *     summary: Create new property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/',
  protect,
  authorize('seller'),
  checkSellerPaidStatus,
  checkSellerApproved,
  uploadPropertyMedia,
  handleUploadError,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('configuration').notEmpty().withMessage('Configuration is required'),
    body('propertyType').notEmpty().withMessage('Property type is required'),
    body('possessionDate').isISO8601().withMessage('Valid possession date is required')
  ],
  createProperty
);

/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Get all properties with filters
 *     tags: [Properties]
 */
router.get('/', optionalAuth, getAllProperties);

/**
 * @swagger
 * /api/properties/my-properties:
 *   get:
 *     summary: Get seller's own properties
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 */
router.get('/my-properties', protect, authorize('seller'), getMyProperties);

/**
 * @swagger
 * /api/properties/stats:
 *   get:
 *     summary: Get property statistics
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 */
router.get('/stats', protect, authorize('seller'), getPropertyStats);

/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Get property by ID
 *     tags: [Properties]
 */
router.get('/:id', optionalAuth, getPropertyById);

/**
 * @swagger
 * /api/properties/{id}:
 *   put:
 *     summary: Update property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  '/:id',
  protect,
  authorize('seller', 'admin'),
  uploadPropertyMedia,
  handleUploadError,
  updateProperty
);

/**
 * @swagger
 * /api/properties/{id}:
 *   delete:
 *     summary: Delete property
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProperty);

module.exports = router;