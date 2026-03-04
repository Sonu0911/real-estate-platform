const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Property title is required'],
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required']
  },
  configuration: {
    type: String,
    required: true,
    enum: ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK', 'Villa', 'Plot']
  },
  location: {
    city: {
      type: String,
      required: true
    },
    locality: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    address: String,
    latitude: Number,
    longitude: Number
  },
  budgetRange: {
    min: Number,
    max: Number
  },
  possessionDate: {
    type: Date,
    required: true
  },
  amenities: [{
    type: String
  }],
  media: {
    sampleFlatVideo: String,
    buildingVideo: String,
    localityVideo: String,
    images: [String]
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionReason: String,
  area: {
    value: Number,
    unit: {
      type: String,
      enum: ['sqft', 'sqm', 'acre']
    }
  },
  propertyType: {
    type: String,
    enum: ['apartment', 'villa', 'plot', 'penthouse', 'studio'],
    required: true
  },
  furnishingStatus: {
    type: String,
    enum: ['furnished', 'semi-furnished', 'unfurnished']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  averageRating: {
  type: Number,
  default: 0,
  min: 0,
  max: 5,
},
totalReviews: {
  type: Number,
  default: 0,
},
}, {
  timestamps: true
});

// Indexes for efficient search
propertySchema.index({ 'location.city': 1, 'location.locality': 1 });
propertySchema.index({ configuration: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ possessionDate: 1 });
propertySchema.index({ status: 1, isPremium: -1, createdAt: -1 });

module.exports = mongoose.model('Property', propertySchema);