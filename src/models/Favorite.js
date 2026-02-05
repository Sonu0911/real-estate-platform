// src/models/Favorite.js - Favorite properties schema

const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  // Buyer jo favorite kar raha hai
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Property jo favorite ki gayi hai
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  }

}, {
  timestamps: true
});

// Ek buyer ek property ko ek hi baar favorite kar sakta hai
favoriteSchema.index({ buyer: 1, property: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);