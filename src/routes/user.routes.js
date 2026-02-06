const express = require('express');
const {
  processSellerPayment,
  getNotifications,
  markNotificationRead,
  getUnreadCount
} = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/roleCheck.middleware');

const router = express.Router();

/**
 * @swagger
 * /api/users/seller-payment:
 *   post:
 *     summary: Process seller payment (Mock)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.post('/seller-payment', protect, authorize('seller'), processSellerPayment);

/**
 * @swagger
 * /api/users/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.get('/notifications', protect, getNotifications);

/**
 * @swagger
 * /api/users/notifications/unread-count:
 *   get:
 *     summary: Get unread notification count
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.get('/notifications/unread-count', protect, getUnreadCount);

/**
 * @swagger
 * /api/users/notifications/{id}/read:
 *   put:
 *     summary: Mark notification as read
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.put('/notifications/:id/read', protect, markNotificationRead);

module.exports = router;