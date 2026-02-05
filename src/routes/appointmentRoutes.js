// src/routes/appointmentRoutes.js - Appointment routes

const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getMyAppointments,
  getSellerAppointments,
  updateAppointmentStatus,
  cancelAppointment,
  getAllAppointmentsAdmin
} = require('../controllers/appointmentController');
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/roleCheck');
const validate = require('../middlewares/validate');
const { appointmentSchema } = require('../utils/validation');

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     summary: Create appointment (Buyer only)
 *     tags: [Appointments]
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
 *               - appointmentType
 *               - appointmentDate
 *             properties:
 *               propertyId:
 *                 type: string
 *               appointmentType:
 *                 type: string
 *                 enum: [video_call, site_visit]
 *               appointmentDate:
 *                 type: string
 *                 format: date-time
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Appointment created successfully
 */
router.post('/', protect, authorize('buyer'), validate(appointmentSchema), createAppointment);
// Buyer: Get own appointments
router.get('/my', protect, authorize('buyer'), getMyAppointments);

// Seller: Get appointments for their properties
router.get('/seller/all', protect, authorize('seller'), getSellerAppointments);

// Seller: Update appointment status
router.put('/:id/status', protect, authorize('seller'), updateAppointmentStatus);

// Buyer: Cancel appointment
router.put('/:id/cancel', protect, authorize('buyer'), cancelAppointment);

// Admin: Get all appointments
router.get('/admin/all', protect, authorize('admin'), getAllAppointmentsAdmin);

module.exports = router;