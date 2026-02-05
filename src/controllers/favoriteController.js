// src/controllers/favoriteController.js - Favorite management

const Favorite = require('../models/Favorite');
const Property = require('../models/Property');
const ApiResponse = require('../utils/response');

// Add property to favorites
exports.addFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.body;

    // Check if property exists
    const property = await Property.findById(propertyId);

    if (!property) {
      return ApiResponse.error(res, 'Property not found', 404);
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      buyer: req.user._id,
      property: propertyId
    });

    if (existingFavorite) {
      return ApiResponse.error(res, 'Property already in favorites', 400);
    }

    // Add to favorites
    const favorite = await Favorite.create({
      buyer: req.user._id,
      property: propertyId
    });

    return ApiResponse.success(res, { favorite }, 'Property added to favorites', 201);

  } catch (error) {
    next(error);
  }
};

// Get user's favorite properties
exports.getMyFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ buyer: req.user._id })
      .populate({
        path: 'property',
        populate: {
          path: 'seller',
          select: 'name email phone'
        }
      })
      .sort({ createdAt: -1 });

    return ApiResponse.success(res, { favorites }, 'Favorites fetched successfully');

  } catch (error) {
    next(error);
  }
};

// Remove from favorites
exports.removeFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    const favorite = await Favorite.findOneAndDelete({
      buyer: req.user._id,
      property: propertyId
    });

    if (!favorite) {
      return ApiResponse.error(res, 'Favorite not found', 404);
    }

    return ApiResponse.success(res, {}, 'Property removed from favorites');

  } catch (error) {
    next(error);
  }
};