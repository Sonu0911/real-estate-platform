const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User.model');
const ResponseHandler = require('../utils/responseHandler');
const { USER_ROLES } = require('../utils/constants');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return ResponseHandler.error(res, 'Validation failed', 400, errors.array());
    }

    const { name, email, password, phone, role, companyName } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return ResponseHandler.error(res, 'User already exists with this email', 400);
    }

    // Create user
    const userData = {
      name,
      email,
      password,
      phone,
      role: role || USER_ROLES.BUYER
    };

    // Add company name for sellers
    if (role === USER_ROLES.SELLER && companyName) {
      userData.companyName = companyName;
    }

    const user = await User.create(userData);

    // Generate token
    const token = generateToken(user._id);

    // Remove password from response
    user.password = undefined;

    return ResponseHandler.success(
      res,
      {
        user,
        token
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return ResponseHandler.error(res, 'Validation failed', 400, errors.array());
    }

    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return ResponseHandler.error(res, 'Invalid credentials', 401);
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return ResponseHandler.error(res, 'Invalid credentials', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      return ResponseHandler.error(res, 'Your account has been deactivated', 403);
    }

    // Generate token
    const token = generateToken(user._id);

    // Remove password from response
    user.password = undefined;

    return ResponseHandler.success(
      res,
      {
        user,
        token
      },
      'Login successful'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Google Login (Mocked)
 * @route   POST /api/auth/google
 * @access  Public
 */
exports.googleLogin = async (req, res, next) => {
  try {
    const { googleId, email, name, avatar } = req.body;

    if (!googleId || !email || !name) {
      return ResponseHandler.error(res, 'Google ID, email and name are required', 400);
    }

    // Check if user exists
    let user = await User.findOne({ $or: [{ email }, { googleId }] });

    if (!user) {
      // Create new user - mock password for Google users
      user = await User.create({
        name,
        email,
        googleId,
        avatar,
        password: 'google_' + Math.random().toString(36).substr(2, 15), // Mock password
        phone: 'N/A', // Can be collected later
        role: USER_ROLES.BUYER
      });
    }

    // Generate token
    const token = generateToken(user._id);

    return ResponseHandler.success(
      res,
      {
        user,
        token
      },
      'Google login successful'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    return ResponseHandler.success(res, user, 'User details fetched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, companyName } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (companyName && req.user.role === USER_ROLES.SELLER) {
      updateData.companyName = companyName;
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    return ResponseHandler.success(res, user, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return ResponseHandler.error(res, 'Please provide current and new password', 400);
    }

    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return ResponseHandler.error(res, 'Current password is incorrect', 401);
    }

    // Update password
    user.password = newPassword;
    await user.save();

    return ResponseHandler.success(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};