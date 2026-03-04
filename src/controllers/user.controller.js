const paymentService = require("../../services/payment.service");
const notificationService = require("../../services/notification.service");
const ResponseHandler = require("../utils/responseHandler");
const razorpayService = require("../../services/razorpayService");
const User = require("../models/User.model");
const emailService = require('../../services/email.service')

// Mock payment (for testing without Razorpay)
exports.mockPayment = async (req, res) => {
  try {
  
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        isPaid: true,
        paymentDetails: {
          orderId: `mock_order_${Date.now()}`,
          paymentId: `mock_payment_${Date.now()}`,
          amount: 5000,
          paidAt: new Date(),
        },
      },
      { new: true }
    ).select('-password');

    res.status(200).json({
      status: 'success',
      message: 'Mock payment successful',
      data: { user },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// Create Razorpay Order
exports.createPaymentOrder = async (req, res) => {
  try {
    const { amount = 5000 } = req.body;
    const userId = req.user._id;

    // Create Razorpay order
    const order = await razorpayService.createOrder(
      amount,
      "INR",
      `seller_payment_${userId}_${Date.now()}`,
    );

    res.status(200).json({
      status: "success",
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Verify Payment
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    // Verify signature
    const isValid = razorpayService.verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    );

    if (!isValid) {
      return res.status(400).json({
        status: "error",
        message: "Invalid payment signature",
      });
    }

    // Update user payment status
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        isPaid: true,
        paymentDetails: {
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          amount: 5000,
          paidAt: new Date(),
        },
      },
      { new: true },
    ).select("-password");

    res.status(200).json({
      status: "success",
      message: "Payment verified successfully",
      data: { user },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};
// Create Razorpay Order
exports.createPaymentOrder = async (req, res) => {
  try {
    const { amount = 5000 } = req.body;
    const userId = req.user._id;

    // Create Razorpay order
    const order = await razorpayService.createOrder(
      amount,
      "INR",
      `seller_payment_${userId}_${Date.now()}`,
    );

    res.status(200).json({
      status: "success",
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Verify Payment
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    // Verify signature
    const isValid = razorpayService.verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    );

    if (!isValid) {
      return res.status(400).json({
        status: "error",
        message: "Invalid payment signature",
      });
    }

    // Update user payment status
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        isPaid: true,
        paymentDetails: {
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          amount: 5000,
          paidAt: new Date(),
        },
      },
      { new: true },
    );

    res.status(200).json({
      status: "success",
      message: "Payment verified successfully",
      data: { user },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};
exports.processSellerPayment = async (req, res, next) => {
  try {
    const { amount = 5000 } = req.body;

    if (req.user.isPaid) {
      return ResponseHandler.error(res, "Payment already completed", 400);
    }

    const result = await paymentService.processSellerPayment(
      req.user.id,
      amount,
    );

    return ResponseHandler.success(
      res,
      result,
      "Payment processed successfully. You can now create property listings.",
    );
  } catch (error) {
    next(error);
  }
};

exports.getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const { notifications, total } =
      await notificationService.getUserNotifications(req.user.id, page, limit);

    return ResponseHandler.paginated(
      res,
      notifications,
      page,
      limit,
      total,
      "Notifications fetched successfully",
    );
  } catch (error) {
    next(error);
  }
};

exports.markNotificationRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(
      req.params.id,
      req.user.id,
    );

    if (!notification) {
      return ResponseHandler.error(res, "Notification not found", 404);
    }

    return ResponseHandler.success(
      res,
      notification,
      "Notification marked as read",
    );
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const Notification = require("../models/Notification.model");

    const count = await Notification.countDocuments({
      user: req.user.id,
      isRead: false,
    });

    return ResponseHandler.success(
      res,
      { count },
      "Unread count fetched successfully",
    );
  } catch (error) {
    next(error);
  }
};
