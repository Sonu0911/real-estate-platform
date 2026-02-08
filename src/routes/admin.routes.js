const express = require('express');
const { body } = require('express-validator');
const {
  getAllUsers, getUserById, updateSellerStatus, getAllPropertiesAdmin,
  updatePropertyStatus, getAllAppointments, getDashboardStats,
  toggleUserStatus, getAnalytics
} = require('../controllers/admin.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/roleCheck.middleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/status', toggleUserStatus);
router.put(
  '/sellers/:id/approval',
  [body('status').isIn(['approved', 'blocked']).withMessage('Invalid status')],
  updateSellerStatus
);
router.get('/properties', getAllPropertiesAdmin);
router.put(
  '/properties/:id/approval',
  [body('status').isIn(['approved', 'rejected']).withMessage('Invalid status')],
  updatePropertyStatus
);
router.get('/appointments', getAllAppointments);

module.exports = router;