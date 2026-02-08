const User = require('../models/User.model');
const notificationService = require('./notification.service');

class PaymentService {
  async processSellerPayment(sellerId, amount = 5000) {
    try {
      const paymentId = 'PAY_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      const seller = await User.findByIdAndUpdate(
        sellerId,
        {
          isPaid: true,
          paymentDate: new Date(),
          paymentAmount: amount
        },
        { new: true }
      );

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

  async verifyPayment(paymentId) {
    return {
      verified: true,
      paymentId,
      status: 'captured'
    };
  }
}

module.exports = new PaymentService();