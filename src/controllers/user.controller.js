const paymentService = require('../services/payment.service');
const notificationService = require('../services/notification.service');
const ResponseHandler = require('../utils/responseHandler');

exports.processSellerPayment = async (req, res, next) => {
  try {
    const { amount = 5000 } = req.body;

    if (req.user.isPaid) {
      return ResponseHandler.error(res, 'Payment already completed', 400);
    }

    const result = await paymentService.processSellerPayment(req.user.id, amount);

    return ResponseHandler.success(
      res,
      result,
      'Payment processed successfully. You can now create property listings.'
    );
  } catch (error) {
    next(error);
  }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const { notifications, total } = await notificationService.getUserNotifications(
      req.user.id,
      page,
      limit
    );

    return ResponseHandler.paginated(
      res,
      notifications,
      page,
      limit,
      total,
      'Notifications fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

exports.markNotificationRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(
      req.params.id,
      req.user.id
    );

    if (!notification) {
      return ResponseHandler.error(res, 'Notification not found', 404);
    }

    return ResponseHandler.success(res, notification, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const Notification = require('../models/Notification.model');
    
    const count = await Notification.countDocuments({
      user: req.user.id,
      isRead: false
    });

    return ResponseHandler.success(res, { count }, 'Unread count fetched successfully');
  } catch (error) {
    next(error);
  }
};