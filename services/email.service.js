const transporter = require('../src/config/email')

// Send email helper
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'PrimeEstate <noreply@primeestate.com>',
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✓ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email send error:', error.message);
    throw new Error('Failed to send email');
  }
};

// Welcome email for new users
const sendWelcomeEmail = async (user) => {
  const subject = 'Welcome to PrimeEstate! 🏠';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #0ea5e9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏠 Welcome to PrimeEstate!</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name}! 👋</h2>
          <p>Thank you for joining PrimeEstate - your trusted partner in finding the perfect property.</p>
          
          ${user.role === 'buyer' ? `
            <h3>As a Buyer, you can:</h3>
            <ul>
              <li>Browse thousands of verified properties</li>
              <li>Save your favorite listings</li>
              <li>Book appointments with sellers</li>
              <li>Get instant notifications on new properties</li>
            </ul>
          ` : ''}
          
          ${user.role === 'seller' ? `
            <h3>As a Seller, your next steps:</h3>
            <ol>
              <li><strong>Complete Payment:</strong> One-time registration fee of ₹5,000</li>
              <li><strong>Wait for Approval:</strong> Our team will review your account</li>
              <li><strong>Start Listing:</strong> Once approved, list unlimited properties</li>
            </ol>
          ` : ''}
          
          ${user.role === 'admin' ? `
            <h3>Admin Access Granted</h3>
            <p>You have full administrative access to manage the platform.</p>
          ` : ''}
          
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="button">
            Visit Dashboard
          </a>
        </div>
        <div class="footer">
          <p>© 2025 PrimeEstate. All rights reserved.</p>
          <p>If you didn't create this account, please ignore this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(user.email, subject, html);
};

// Payment success email
const sendPaymentSuccessEmail = async (user, paymentDetails) => {
  const subject = '✅ Payment Successful - PrimeEstate';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .success-icon { font-size: 60px; margin-bottom: 20px; }
        .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .details table { width: 100%; }
        .details td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
        .details td:first-child { font-weight: bold; color: #6b7280; }
        .button { display: inline-block; background: #0ea5e9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">✅</div>
          <h1>Payment Successful!</h1>
        </div>
        <div class="content">
          <h2>Hello ${user.name}!</h2>
          <p>Your payment has been successfully processed. Thank you for choosing PrimeEstate!</p>
          
          <div class="details">
            <table>
              <tr>
                <td>Payment ID:</td>
                <td>${paymentDetails.paymentId}</td>
              </tr>
              <tr>
                <td>Order ID:</td>
                <td>${paymentDetails.orderId}</td>
              </tr>
              <tr>
                <td>Amount:</td>
                <td><strong>₹${paymentDetails.amount}</strong></td>
              </tr>
              <tr>
                <td>Date:</td>
                <td>${new Date(paymentDetails.paidAt).toLocaleString()}</td>
              </tr>
              <tr style="border-bottom: none;">
                <td>Status:</td>
                <td><span style="color: #10b981; font-weight: bold;">✓ Paid</span></td>
              </tr>
            </table>
          </div>
          
          <h3>🎉 What's Next?</h3>
          <ol>
            <li><strong>Account Review:</strong> Our team will review your seller account within 24-48 hours</li>
            <li><strong>Approval Email:</strong> You'll receive an email once approved</li>
            <li><strong>Start Listing:</strong> After approval, you can list unlimited properties</li>
          </ol>
          
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/seller/dashboard" class="button">
            View Dashboard
          </a>
        </div>
        <div class="footer">
          <p>© 2025 PrimeEstate. All rights reserved.</p>
          <p>Questions? Contact us at support@primeestate.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(user.email, subject, html);
};

// Seller approval email
const sendSellerApprovalEmail = async (user) => {
  const subject = '🎉 Your Seller Account is Approved!';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .success-icon { font-size: 60px; margin-bottom: 20px; }
        .feature-box { background: white; padding: 15px; border-left: 4px solid #8b5cf6; margin: 10px 0; border-radius: 5px; }
        .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">🎉</div>
          <h1>Congratulations!</h1>
          <p>Your Seller Account is Approved</p>
        </div>
        <div class="content">
          <h2>Hello ${user.name}!</h2>
          <p>Great news! Your seller account has been approved by our admin team.</p>
          
          <h3>✨ You Can Now:</h3>
          
          <div class="feature-box">
            <strong>📝 List Properties</strong><br>
            Create unlimited property listings with photos and details
          </div>
          
          <div class="feature-box">
            <strong>📅 Manage Appointments</strong><br>
            View and manage appointment requests from buyers
          </div>
          
          <div class="feature-box">
            <strong>📊 Track Performance</strong><br>
            Access analytics dashboard to monitor your listings
          </div>
          
          <div class="feature-box">
            <strong>⭐ Premium Features</strong><br>
            Get priority support and verified seller badge
          </div>
          
          <h3>🚀 Get Started:</h3>
          <p>Click the button below to create your first property listing!</p>
          
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/seller/dashboard" class="button">
            Go to Dashboard
          </a>
        </div>
        <div class="footer">
          <p>© 2025 PrimeEstate. All rights reserved.</p>
          <p>Need help? Contact us at support@primeestate.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(user.email, subject, html);
};

// Property approval email
const sendPropertyApprovalEmail = async (user, property) => {
  const subject = '✅ Your Property is Live on PrimeEstate!';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .property-card { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .button { display: inline-block; background: #0ea5e9; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Property Approved!</h1>
          <p>Your listing is now live</p>
        </div>
        <div class="content">
          <h2>Hello ${user.name}!</h2>
          <p>Congratulations! Your property listing has been approved and is now visible to thousands of buyers.</p>
          
          <div class="property-card">
            <h3>${property.title}</h3>
            <p><strong>📍 Location:</strong> ${property.location?.locality}, ${property.location?.city}</p>
            <p><strong>💰 Price:</strong> ₹${(property.price / 100000).toFixed(2)} Lac</p>
            <p><strong>🏠 Type:</strong> ${property.configuration} ${property.propertyType}</p>
          </div>
          
          <h3>📊 What Happens Next?</h3>
          <ul>
            <li>Your property is now searchable on our platform</li>
            <li>Buyers can view details and contact you</li>
            <li>You'll receive notifications for appointment requests</li>
            <li>Track views and interest in your dashboard</li>
          </ul>
          
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/properties/${property._id}" class="button">
            View Your Listing
          </a>
        </div>
        <div class="footer">
          <p>© 2025 PrimeEstate. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(user.email, subject, html);
};

// Appointment booking email to seller
const sendAppointmentNotificationToSeller = async (seller, buyer, appointment, property) => {
  const subject = '📅 New Appointment Request - PrimeEstate';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .appointment-card { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
        .button { display: inline-block; background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📅 New Appointment Request</h1>
        </div>
        <div class="content">
          <h2>Hello ${seller.name}!</h2>
          <p>You have a new appointment request for your property.</p>
          
          <div class="appointment-card">
            <h3>Appointment Details:</h3>
            <p><strong>Property:</strong> ${property.title}</p>
            <p><strong>Buyer:</strong> ${buyer.name}</p>
            <p><strong>Email:</strong> ${buyer.email}</p>
            <p><strong>Phone:</strong> ${buyer.phone}</p>
            <p><strong>Type:</strong> ${appointment.type === 'video_call' ? '📹 Video Call' : '🏠 Site Visit'}</p>
            <p><strong>Date:</strong> ${new Date(appointment.scheduledDate).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${appointment.scheduledTime || 'TBD'}</p>
            ${appointment.buyerNotes ? `<p><strong>Notes:</strong> ${appointment.buyerNotes}</p>` : ''}
          </div>
          
          <p>Please review this request and respond to the buyer at your earliest convenience.</p>
          
          <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/seller/appointments" class="button">
            View Appointments
          </a>
        </div>
        <div class="footer">
          <p>© 2025 PrimeEstate. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail(seller.email, subject, html);
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPaymentSuccessEmail,
  sendSellerApprovalEmail,
  sendPropertyApprovalEmail,
  sendAppointmentNotificationToSeller,
};