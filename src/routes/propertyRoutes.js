// src/routes/propertyRoutes.js - Property routes

const express = require('express');
const router = express.Router();
const {
  createProperty,
  getAllProperties,
  getPropertyById,
  getMyProperties,
  updateProperty,
  deleteProperty,
  getAllPropertiesAdmin,
  approveProperty,
  rejectProperty
} = require('../controllers/propertyController');
const { protect } = require('../middlewares/auth');
const { authorize, checkSellerPaid, checkSellerApproved } = require('../middlewares/roleCheck');
const validate = require('../middlewares/validate');
const { propertySchema } = require('../utils/validation');
const upload = require('../middlewares/upload');
/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Get all approved properties (Public)
 *     tags: [Properties]
 *     parameters:
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *       - in: query
 *         name: locality
 *         schema:
 *           type: string
 *       - in: query
 *         name: configuration
 *         schema:
 *           type: string
 *           enum: [1BHK, 2BHK, 3BHK, 4BHK, 5BHK, Villa, Plot]
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Properties fetched successfully
 */
router.get('/', getAllProperties);

/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Get single property by ID
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Property fetched successfully
 */
router.get('/:id', getPropertyById);

/**
 * @swagger
 * /api/properties:
 *   post:
 *     summary: Create new property (Seller only)
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - price
 *               - configuration
 *               - location
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               configuration:
 *                 type: string
 *     responses:
 *       201:
 *         description: Property created successfully
 */
router.post('/', 
  protect, 
  authorize('seller'), 
  checkSellerPaid, 
  checkSellerApproved,
  upload.array('images', 10), // 10 images tak upload
  validate(propertySchema), 
  createProperty
);

// Image upload separately 
router.post('/upload-images', 
  protect, 
  authorize('seller'),
  upload.array('images', 10),
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return ApiResponse.error(res, 'No files uploaded', 400);
    }
    
    const imageUrls = req.files.map(file => `/uploads/properties/${file.filename}`);
    return ApiResponse.success(res, { images: imageUrls }, 'Images uploaded successfully');
  }
);
// Seller: Get own properties
router.get('/my/properties', protect, authorize('seller'), getMyProperties);

// Seller: Update own property
router.put('/:id', protect, authorize('seller'), updateProperty);

// Seller: Delete own property
router.delete('/:id', protect, authorize('seller'), deleteProperty);

// Admin: Get all properties (including pending)
router.get('/admin/all', protect, authorize('admin'), getAllPropertiesAdmin);

// Admin: Approve property
router.put('/admin/approve/:id', protect, authorize('admin'), approveProperty);

// Admin: Reject property
router.put('/admin/reject/:id', protect, authorize('admin'), rejectProperty);

module.exports = router;