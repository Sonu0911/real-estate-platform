// src/middlewares/rateLimiter.js - Rate limiting
const rateLimit = require('express-rate-limit');

// Login ke liye - 5 attempts in 15 minutes
exports.loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: 'Too many login attempts, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});

// Registration ke liye - 3 accounts in 1 hour
exports.registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: 'Too many accounts created, please try again after 1 hour',
  standardHeaders: true,
  legacyHeaders: false,
});

// General API ke liye - 100 requests in 15 minutes
exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});