const User = require('../models/User.model');
const notificationService = require('./notification.service');

class PaymentService {
  // Mock payment processing
  async processSellerPayment(sellerId, amount = 5000) {
    try {
      // Mock: In real scenario, integrate with Razorpay/Stripe
      const paymentId = 'PAY_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      // Update seller payment status
      const seller = await User.findByIdAndUpdate(
        sellerId,
        {
          isPaid: true,
          paymentDate: new Date(),
          paymentAmount: amount
        },
        { new: true }
      );

      // Send notification
      await notificationService.notifyPaymentReceived(seller, amount);

      console.log('💰 Mock Payment Processed:', {
        paymentId,
        sellerId,
        amount,
        status: 'success'
      });

      return {
        success: true,
        paymentId,
        amount,
        seller
      };
    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  // Verify payment (mock)
  async verifyPayment(paymentId) {
    // Mock verification
    return {
      verified: true,
      paymentId,
      status: 'captured'
    };
  }
}

module.exports = new PaymentService();