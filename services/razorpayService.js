const Razorpay = require('razorpay');
const crypto = require('crypto');

// Add debug logs
console.log('🔍 Razorpay Debug:');
console.log('Key ID:', process.env.RAZORPAY_KEY_ID);
console.log('Key Secret:', process.env.RAZORPAY_KEY_SECRET ? '✓ Present' : '✗ Missing');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrder = async (amount, currency = 'INR', receipt) => {
  try {
    console.log('📦 Creating order:', { amount, currency, receipt });
    
    const options = {
      amount: amount * 100,
      currency,
      receipt,
      payment_capture: 1,
    };

    const order = await razorpay.orders.create(options);
    console.log('✅ Order created:', order.id);
    
    return order;
  } catch (error) {
    console.error('❌ Razorpay Error:', error);
    console.error('Error details:', error.error);
    throw new Error(`Razorpay order creation failed: ${error.message}`);
  }
};

const verifyPaymentSignature = (orderId, paymentId, signature) => {
  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generatedSignature === signature;
};

module.exports = {
  createOrder,
  verifyPaymentSignature,
};