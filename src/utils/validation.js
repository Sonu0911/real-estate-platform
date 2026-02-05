// src/utils/validation.js - Joi validation schemas
const Joi = require('joi');

// User registration validation
exports.registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required().messages({
    'string.empty': 'Name is required',
    'string.min': 'Name must be at least 2 characters',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'string.empty': 'Email is required',
  }),
  password: Joi.string()
    .min(8)
    .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])'))
    .required()
    .messages({
      'string.pattern.base': 'Password must contain uppercase, lowercase, number and special character',
      'string.min': 'Password must be at least 8 characters',
    }),
  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required()
    .messages({
      'string.pattern.base': 'Phone number must be 10 digits',
    }),
  role: Joi.string().valid('buyer', 'seller').optional(),
});

// Login validation
exports.loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Property creation validation
exports.propertySchema = Joi.object({
  title: Joi.string().min(5).max(200).required().messages({
    'string.empty': 'Title is required',
    'string.min': 'Title must be at least 5 characters',
  }),
  description: Joi.string().min(20).max(2000).required().messages({
    'string.min': 'Description must be at least 20 characters',
  }),
  price: Joi.number().min(1).required().messages({
    'number.min': 'Price must be greater than 0',
  }),
  configuration: Joi.string()
    .valid('1BHK', '2BHK', '3BHK', '4BHK', '5BHK', 'Villa', 'Plot', 'Penthouse')
    .required(),
  location: Joi.object({
    city: Joi.string().required(),
    locality: Joi.string().required(),
    state: Joi.string().required(),
    address: Joi.string().required(),
    latitude: Joi.number().optional(),
    longitude: Joi.number().optional(),
  }).required(),
  budgetRange: Joi.object({
    min: Joi.number().required(),
    max: Joi.number().min(Joi.ref('min')).required().messages({
      'number.min': 'Max budget must be greater than min budget',
    }),
  }).required(),
  possessionDate: Joi.date().min('now').required().messages({
    'date.min': 'Possession date cannot be in the past',
  }),
  amenities: Joi.array().items(Joi.string()).optional(),
  sampleFlatVideo: Joi.string().uri().optional(),
  buildingVideo: Joi.string().uri().optional(),
  images: Joi.array().items(Joi.string()).optional(),
  isPremium: Joi.boolean().optional(),
});

// Appointment validation
exports.appointmentSchema = Joi.object({
  propertyId: Joi.string().required().messages({
    'string.empty': 'Property ID is required',
  }),
  appointmentType: Joi.string().valid('video_call', 'site_visit').required(),
  appointmentDate: Joi.date().min('now').required().messages({
    'date.min': 'Appointment date cannot be in the past',
  }),
  message: Joi.string().max(500).optional(),
});

// Favorite validation
exports.favoriteSchema = Joi.object({
  propertyId: Joi.string().required(),
});