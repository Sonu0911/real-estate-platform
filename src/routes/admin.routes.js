const express = require('express');
const { body } = require('express-validator');
const {
  getAllUsers,
  getUserById,
  updateSellerStatus,
  getAllPropertiesAdmin,
  updatePropertyStatus,
  getAllAppointments,
  getDashboardStats,
  toggleUserStatus,
  getAnalytics
} = require('../controllers/admin.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/roleCheck.middleware');

const router = express.Router();

// All routes are admin only
router.use(protect);
router.use(authorize('admin'));

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     summary: Get dashboard statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/dashboard', getDashboardStats);

/**
 * @swagger
 * /api/admin/analytics:
 *   get:
 *     summary: Get platform analytics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/analytics', getAnalytics);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     summary: Get all users
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/users', getAllUsers);

/**
 * @swagger
 * /api/admin/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/users/:id', getUserById);

/**
 * @swagger
 * /api/admin/users/{id}/status:
 *   put:
 *     summary: Toggle user active status
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.put('/users/:id/status', toggleUserStatus);

/**
 * @swagger
 * /api/admin/sellers/{id}/approval:
 *   put:
 *     summary: Approve or block seller
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  '/sellers/:id/approval',
  [
    body('status').isIn(['approved', 'blocked']).withMessage('Invalid status')
  ],
  updateSellerStatus
);

/**
 * @swagger
 * /api/admin/properties:
 *   get:
 *     summary: Get all properties (admin view)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/properties', getAllPropertiesAdmin);

/**
 * @swagger
 * /api/admin/properties/{id}/approval:
 *   put:
 *     summary: Approve or reject property
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  '/properties/:id/approval',
  [
    body('status').isIn(['approved', 'rejected']).withMessage('Invalid status')
  ],
  updatePropertyStatus
);

/**
 * @swagger
 * /api/admin/appointments:
 *   get:
 *     summary: Get all appointments
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/appointments', getAllAppointments);

module.exports = router;