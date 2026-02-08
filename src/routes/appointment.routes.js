const express = require('express');
const { body } = require('express-validator');
const {
  createAppointment, getAppointments, getAppointmentById,
  updateAppointmentStatus, rescheduleAppointment, getAppointmentStats
} = require('../controllers/appointment.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/roleCheck.middleware');

const router = express.Router();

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

router.get('/', protect, getAppointments);
router.get('/stats', protect, getAppointmentStats);
router.get('/:id', protect, getAppointmentById);
router.put(
  '/:id/status',
  protect,
  [
    body('status').isIn(['scheduled', 'completed', 'cancelled', 'rescheduled'])
      .withMessage('Invalid status')
  ],
  updateAppointmentStatus
);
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