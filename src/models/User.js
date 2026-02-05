// src/models/User.js - User database schema

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
password: {
  type: String,
  required: [true, 'Password is required'],
  minlength: [8, 'Password must be at least 8 characters'],
  select: false,
  validate: {
    validator: function(v) {
      // Password must contain: uppercase, lowercase, number, special char
      return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(v);
    },
    message: 'Password must contain uppercase, lowercase, number and special character'
  }
},
  phone: {
    type: String,
    required: [true, 'Phone number is required']
  },
  
  // Role: buyer, seller, admin
  role: {
    type: String,
    enum: ['buyer', 'seller', 'admin'],
    default: 'buyer'
  },

  // Seller ke liye - Registration fee paid hai ya nahi
  isPaid: {
    type: Boolean,
    default: false
  },
  paymentDate: {
    type: Date
  },
  
  // Account status - Admin block kar sakta hai
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Seller ko admin approve karega
  isApproved: {
    type: Boolean,
    default: false
  },

  // Google login ke liye (mock)
  googleId: {
    type: String,
    sparse: true
  }

}, {
  timestamps: true // createdAt aur updatedAt automatic add hoga
});

// Password save karne se pehle hash karo
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Password match karne ka method
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);