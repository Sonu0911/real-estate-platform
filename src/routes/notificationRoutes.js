// src/routes/notificationRoutes.js - Notification routes
const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const notificationService = require('../services/notificationService');
const ApiResponse = require('../utils/response');
const Notification = require('../models/Notification');

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get user's notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications fetched successfully
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const notifications = await notificationService.getUserNotifications(req.user._id);
    return ApiResponse.success(res, { notifications }, 'Notifications fetched successfully');
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   put:
 *     summary: Mark notification as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification marked as read
 */
router.put('/:id/read', protect, async (req, res, next) => {
  try {
    await notificationService.markAsRead(req.params.id);
    return ApiResponse.success(res, {}, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/notifications/unread-count:
 *   get:
 *     summary: Get unread notification count
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count fetched
 */
router.get('/unread-count', protect, async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      user: req.user._id,
      isRead: false
    });
    return ApiResponse.success(res, { count }, 'Unread count fetched');
  } catch (error) {
    next(error);
  }
});

module.exports = router;