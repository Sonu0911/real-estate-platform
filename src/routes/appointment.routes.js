const express = require('express');
const { body } = require('express-validator');
const {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  rescheduleAppointment,
  getAppointmentStats
} = require('../controllers/appointment.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/roleCheck.middleware');

const router = express.Router();

/**
 * @swagger
 * /api/appointments:
 *   post:
 *     summary: Create new appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/',
  protect,
  authorize('buyer'),
  [
    body('propertyId').notEmpty().withMessage('Property ID is required'),
    body('type').isIn(['video_call', 'site_visit']).withMessage('Invalid appointment type'),
    body('scheduledDate').isISO8601().withMessage('Valid scheduled date is required'),
    body('scheduledTime').notEmpty().withMessage('Scheduled time is required')
  ],
  createAppointment
);

/**
 * @swagger
 * /api/appointments:
 *   get:
 *     summary: Get all appointments
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', protect, getAppointments);

/**
 * @swagger
 * /api/appointments/stats:
 *   get:
 *     summary: Get appointment statistics
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 */
router.get('/stats', protect, getAppointmentStats);

/**
 * @swagger
 * /api/appointments/{id}:
 *   get:
 *     summary: Get appointment by ID
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', protect, getAppointmentById);

/**
 * @swagger
 * /api/appointments/{id}/status:
 *   put:
 *     summary: Update appointment status
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  '/:id/status',
  protect,
  [
    body('status').isIn(['scheduled', 'completed', 'cancelled', 'rescheduled'])
      .withMessage('Invalid status')
  ],
  updateAppointmentStatus
);

/**
 * @swagger
 * /api/appointments/{id}/reschedule:
 *   put:
 *     summary: Reschedule appointment
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  '/:id/reschedule',
  protect,
  [
    body('scheduledDate').isISO8601().withMessage('Valid scheduled date is required'),
    body('scheduledTime').notEmpty().withMessage('Scheduled time is required')
  ],
  rescheduleAppointment
);

module.exports = router;