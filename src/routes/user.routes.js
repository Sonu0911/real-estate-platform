const express = require("express");
const {
  processSellerPayment,
  getNotifications,
  markNotificationRead,
  getUnreadCount,
} = require("../controllers/user.controller");
const { protect } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/roleCheck.middleware");
const userController=require("../controllers/user.controller")
const router = express.Router();

router.post(
  "/seller-payment",
  protect,
  authorize("seller"),
  processSellerPayment,
);
router.get("/notifications", protect, getNotifications);
router.get("/notifications/unread-count", protect, getUnreadCount);
router.put("/notifications/:id/read", protect, markNotificationRead);
router.post(
  "/create-payment-order",
  protect,
  authorize("seller"),
  userController.createPaymentOrder,
);
router.post(
  "/verify-payment",
  protect,
  authorize("seller"),
  userController.verifyPayment,
);
router.post('/mock-payment', protect, authorize('seller'), userController.mockPayment);

module.exports = router;
