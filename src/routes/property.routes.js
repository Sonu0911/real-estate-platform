const express = require('express');
const { body } = require('express-validator');
const {
  createProperty, getAllProperties, getPropertyById, getMyProperties,
  updateProperty, deleteProperty, getPropertyStats,compareProperties
} = require('../controllers/property.controller');
const { protect, optionalAuth } = require('../middlewares/auth.middleware');
const { authorize, checkSellerPaidStatus, checkSellerApproved } = require('../middlewares/roleCheck.middleware');
const { uploadPropertyMedia, handleUploadError } = require('../middlewares/upload.middleware');
const { uploadPropertyImages } = require('../config/cloudinary');

const router = express.Router();
router.post(
  '/',
  protect,
  authorize('seller'),
  uploadPropertyImages.array('images', 10), // Max 10 images
  createProperty
);
// router.post(
//   '/',
//   protect,
//   authorize('seller'),
//   checkSellerPaidStatus,
//   checkSellerApproved,
//   uploadPropertyMedia,
//   handleUploadError,
//   [
//     body('title').notEmpty().withMessage('Title is required'),
//     body('description').notEmpty().withMessage('Description is required'),
//     body('price').isNumeric().withMessage('Price must be a number'),
//     body('configuration').notEmpty().withMessage('Configuration is required'),
//     body('propertyType').notEmpty().withMessage('Property type is required'),
//     body('possessionDate').isISO8601().withMessage('Valid possession date is required')
//   ],
//   createProperty
// );

router.get('/', optionalAuth, getAllProperties);
router.get('/my-properties', protect, authorize('seller'), getMyProperties);
router.get('/stats', protect, authorize('seller'), getPropertyStats);
router.get('/:id', optionalAuth, getPropertyById);
router.put('/:id', protect, authorize('seller', 'admin'), uploadPropertyMedia, handleUploadError, updateProperty);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProperty);
router.post('/compare', compareProperties)
module.exports = router;