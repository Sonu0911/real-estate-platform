const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const ResponseHandler = require('../utils/responseHandler');

exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return ResponseHandler.error(res, 'Not authorized to access this route', 401);
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return ResponseHandler.error(res, 'User not found', 404);
      }

      if (!req.user.isActive) {
        return ResponseHandler.error(res, 'User account is deactivated', 403);
      }

      next();
    } catch (error) {
      return ResponseHandler.error(res, 'Not authorized, token failed', 401);
    }
  } catch (error) {
    return ResponseHandler.error(res, error.message, 500);
  }
};

exports.optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
      } catch (error) {
        req.user = null;
      }
    }

    next();
  } catch (error) {
    next();
  }
};