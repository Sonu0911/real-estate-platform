// src/models/Notification.js - Notification schema (Mock)

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  // Notification kisko bhejni hai
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Notification type
  type: {
    type: String,
    enum: ['appointment_created', 'appointment_confirmed', 'appointment_cancelled', 'property_approved', 'property_rejected'],
    required: true
  },

  // Notification message
  message: {
    type: String,
    required: true
  },

  // Related property (optional)
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  },

  // Related appointment (optional)
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },

  // Delivery method (mock)
  deliveryMethod: {
    type: String,
    enum: ['email', 'sms', 'whatsapp'],
    default: 'email'
  },

  // Notification read hua ya nahi
  isRead: {
    type: Boolean,
    default: false
  }

}, {
  timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);