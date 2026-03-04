const razorpayService = require("./razorpayService");
const User = require("../src/models/User.model");

// Process seller payment
const processSellerPayment = async (userId, amount = 5000) => {
  try {
    // Create Razorpay order
    const order = await razorpayService.createOrder(
      amount,
      "INR",
      `seller_payment_${userId}_${Date.now()}`,
    );

    return {
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    };
  } catch (error) {
    console.error("Payment processing error:", error.message);
    throw new Error("Failed to process payment");
  }
};

// Verify and update payment status
const verifyAndUpdatePayment = async (userId, paymentDetails) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      paymentDetails;

    // Verify signature
    const isValid = razorpayService.verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    );

    if (!isValid) {
      throw new Error("Invalid payment signature");
    }

    // Update user payment status
    const user = await User.findByIdAndUpdate(
      userId,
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

    return {
      success: true,
      user,
    };
  } catch (error) {
    console.error("Payment verification error:", error.message);
    throw error;
  }
};

// Check payment status
const checkPaymentStatus = async (userId) => {
  try {
    const user = await User.findById(userId).select("isPaid paymentDetails");

    return {
      isPaid: user.isPaid,
      paymentDetails: user.paymentDetails,
    };
  } catch (error) {
    console.error("Error checking payment status:", error.message);
    throw error;
  }
};

// Mock payment (for testing without Razorpay)
const mockPayment = async (userId) => {
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        isPaid: true,
        paymentDetails: {
          orderId: `mock_order_${Date.now()}`,
          paymentId: `mock_payment_${Date.now()}`,
          amount: 5000,
          paidAt: new Date(),
        },
      },
      { new: true },
    ).select("-password");

    return {
      success: true,
      user,
    };
  } catch (error) {
    console.error("Mock payment error:", error.message);
    throw error;
  }
};

module.exports = {
  processSellerPayment,
  verifyAndUpdatePayment,
  checkPaymentStatus,
  mockPayment,
};
