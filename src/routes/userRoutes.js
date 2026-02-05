// src/routes/userRoutes.js - User management routes (Admin)

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const ApiResponse = require('../utils/response');
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/roleCheck');

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [buyer, seller, admin]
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
 *         description: Users fetched successfully
 */
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (role) filter.role = role;

    const skip = (Number(page) - 1) * Number(limit);

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments(filter);

    return ApiResponse.success(res, {
      users,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      }
    }, 'Users fetched successfully');

  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/users/{id}/approve:
 *   put:
 *     summary: Approve seller account (Admin only)
 *     tags: [Users]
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
 *         description: Seller approved successfully
 */
router.put('/:id/approve', protect, authorize('admin'), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    ).select('-password');

    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    if (user.role !== 'seller') {
      return ApiResponse.error(res, 'Only sellers can be approved', 400);
    }

    return ApiResponse.success(res, { user }, 'Seller approved successfully');

  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/users/{id}/block:
 *   put:
 *     summary: Block/Unblock user (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User status updated
 */
router.put('/:id/block', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    const message = isActive ? 'User unblocked successfully' : 'User blocked successfully';
    return ApiResponse.success(res, { user }, message);

  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/users/{id}/payment:
 *   put:
 *     summary: Mark seller as paid (Admin only)
 *     tags: [Users]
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
 *         description: Payment status updated
 */
router.put('/:id/payment', protect, authorize('admin'), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { 
        isPaid: true,
        paymentDate: new Date()
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    if (user.role !== 'seller') {
      return ApiResponse.error(res, 'Only sellers need payment', 400);
    }

    return ApiResponse.success(res, { user }, 'Seller marked as paid');

  } catch (error) {
    next(error);
  }
});

module.exports = router;