// src/controllers/authController.js - Authentication logic

const User = require('../models/User');
const jwt = require('jsonwebtoken');
const ApiResponse = require('../utils/response');

// JWT Token generate karo
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// Register new user
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return ApiResponse.error(res, 'User already exists with this email', 400);
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role || 'buyer' // Default buyer
    });

    // Token generate karo
    const token = generateToken(user._id);

    // Password hata ke response bhejo
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isPaid: user.isPaid,
      isApproved: user.isApproved
    };

    return ApiResponse.success(res, { user: userResponse, token }, 'User registered successfully', 201);

  } catch (error) {
    next(error);
  }
};

// Login user
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

   if (!email || !password) {
  return ApiResponse.error(res, 'Email and password are required', 400);
}

// Email format check
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  return ApiResponse.error(res, 'Please provide a valid email address', 400);
}

    // User find karo (password include karo)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return ApiResponse.error(res, 'Invalid credentials', 401);
    }

    // Password match karo
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return ApiResponse.error(res, 'Invalid credentials', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      return ApiResponse.error(res, 'Your account has been blocked', 403);
    }

    // Token generate karo
    const token = generateToken(user._id);

    // Response
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isPaid: user.isPaid,
      isApproved: user.isApproved
    };

    return ApiResponse.success(res, { user: userResponse, token }, 'Login successful');

  } catch (error) {
    next(error);
  }
};

// Get current logged in user
exports.getMe = async (req, res, next) => {
  try {
    const user = req.user; // Auth middleware se aaya

    return ApiResponse.success(res, { user }, 'User details fetched');

  } catch (error) {
    next(error);
  }
};

// Mock Google Login
exports.googleLogin = async (req, res, next) => {
  try {
    const { email, name, googleId } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });

    if (!user) {
      // New user create karo
      user = await User.create({
        name,
        email,
        googleId,
        phone: '0000000000', // Mock phone
        password: Math.random().toString(36).slice(-8), // Random password
        role: 'buyer'
      });
    }

    // Token generate karo
    const token = generateToken(user._id);

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    return ApiResponse.success(res, { user: userResponse, token }, 'Google login successful');

  } catch (error) {
    next(error);
  }
};