const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User.model');
const ResponseHandler = require('../utils/responseHandler');
const { USER_ROLES } = require('../utils/constants');
const emailService = require('../../services/email.service')

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return ResponseHandler.error(res, 'Validation failed', 400, errors.array());
    }

    const { name, email, password, phone, role, companyName } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return ResponseHandler.error(res, 'User already exists with this email', 400);
    }

    const userData = {
      name,
      email,
      password,
      phone,
      role: role || USER_ROLES.BUYER
    };

    if (role === USER_ROLES.SELLER && companyName) {
      userData.companyName = companyName;
    }

    const user = await User.create(userData);
    const token = generateToken(user._id);

    user.password = undefined;
  emailService.sendWelcomeEmail(user).catch(err => {
      console.error('Failed to send welcome email:', err.message);
    });

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: { token, user },
    });

  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return ResponseHandler.error(res, 'Validation failed', 400, errors.array());
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return ResponseHandler.error(res, 'Invalid credentials', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return ResponseHandler.error(res, 'Invalid credentials', 401);
    }

    if (!user.isActive) {
      return ResponseHandler.error(res, 'Your account has been deactivated', 403);
    }

    const token = generateToken(user._id);
    user.password = undefined;

    return ResponseHandler.success(res, { user, token }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

exports.googleLogin = async (req, res, next) => {
  try {
    const { googleId, email, name, avatar } = req.body;

    if (!googleId || !email || !name) {
      return ResponseHandler.error(res, 'Google ID, email and name are required', 400);
    }

    let user = await User.findOne({ $or: [{ email }, { googleId }] });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        avatar,
        password: 'google_' + Math.random().toString(36).substr(2, 15),
        phone: 'N/A',
        role: USER_ROLES.BUYER
      });
    }

    const token = generateToken(user._id);

    return ResponseHandler.success(res, { user, token }, 'Google login successful');
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    return ResponseHandler.success(res, user, 'User details fetched successfully');
  } catch (error) {
    next(error);
  }
};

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
      { new: true, runValidators: true }
    );

    return ResponseHandler.success(res, user, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return ResponseHandler.error(res, 'Please provide current and new password', 400);
    }

    const user = await User.findById(req.user.id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return ResponseHandler.error(res, 'Current password is incorrect', 401);
    }

    user.password = newPassword;
    await user.save();

    return ResponseHandler.success(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};