const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  type: {
    type: String,
    enum: ['video_call', 'site_visit'],
    required: true
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  scheduledTime: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
    default: 'scheduled'
  },
  buyerNotes: String,
  sellerNotes: String,
  meetingLink: String, // For video calls
  address: String, // For site visits
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellationReason: String
}, {
  timestamps: true
});

// Indexes
appointmentSchema.index({ buyer: 1, scheduledDate: 1 });
appointmentSchema.index({ seller: 1, status: 1 });
appointmentSchema.index({ property: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);