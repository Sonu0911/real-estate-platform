// src/models/Appointment.js - Appointment schema

const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  // Buyer jo appointment book kar raha hai
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Seller (Builder) jiski property hai
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Property jiske liye appointment hai
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },

  // Appointment type: Video Call ya Site Visit
  appointmentType: {
    type: String,
    enum: ['video_call', 'site_visit'],
    required: [true, 'Appointment type is required']
  },

  // Appointment date aur time
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required']
  },

  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },

  // Buyer ka message/note
  message: {
    type: String
  },

  // Seller ka response
  sellerResponse: {
    type: String
  }

}, {
  timestamps: true
});

// Indexes for faster queries
appointmentSchema.index({ buyer: 1, status: 1 });
appointmentSchema.index({ seller: 1, status: 1 });
appointmentSchema.index({ property: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);