const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
   type: {
  type: String,
  enum: [
    'appointment_scheduled', 
    'appointment_updated', 
    'appointment_cancelled', 
    'property_approved', 
    'property_rejected', 
    'payment_received',
    'account_approved', 
    'account_blocked'      
  ],
  required: true
},
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['appointment', 'property', 'payment']
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  deliveryMethod: {
    email: {
      type: Boolean,
      default: false
    },
    sms: {
      type: Boolean,
      default: false
    },
    whatsapp: {
      type: Boolean,
      default: false
    }
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isSent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);