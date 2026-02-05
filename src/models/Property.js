// src/models/Property.js - Property database schema

const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  // Basic Details
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required']
  },
  
  // Configuration: 1BHK, 2BHK, 3BHK, 4BHK, Villa, Plot
  configuration: {
    type: String,
    required: [true, 'Configuration is required'],
    enum: ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK', 'Villa', 'Plot', 'Penthouse']
  },

  // Location Details
  location: {
    city: {
      type: String,
      required: [true, 'City is required']
    },
    locality: {
      type: String,
      required: [true, 'Locality is required']
    },
    state: {
      type: String,
      required: [true, 'State is required']
    },
    address: {
      type: String,
      required: [true, 'Address is required']
    },
    // Map coordinates (mock kar sakte hain)
    latitude: Number,
    longitude: Number
  },

  // Budget range
  budgetRange: {
    min: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      required: true
    }
  },

  // Possession date
  possessionDate: {
    type: Date,
    required: [true, 'Possession date is required']
  },

  // Amenities - Multiple select kar sakte hain
  amenities: [{
    type: String,
    enum: [
      'Swimming Pool', 'Gym', 'Parking', 'Garden', 'Security',
      'Power Backup', 'Lift', 'Club House', 'Children Play Area',
      'Jogging Track', 'CCTV', 'Intercom', 'Maintenance Staff'
    ]
  }],

  // Videos/Images URLs
  sampleFlatVideo: {
    type: String // YouTube link ya video URL
  },
  buildingVideo: {
    type: String
  },
  images: [{
    type: String // Image URLs
  }],

  // Premium listing - Higher visibility
  isPremium: {
    type: Boolean,
    default: false
  },

  // Property status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },

  // Seller (Builder) reference
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Admin remarks (rejection reason)
  adminRemarks: {
    type: String
  }

}, {
  timestamps: true
});

// Search ke liye index banao (faster search)
propertySchema.index({ 'location.city': 1, 'location.locality': 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ configuration: 1 });
propertySchema.index({ status: 1 });

module.exports = mongoose.model('Property', propertySchema);