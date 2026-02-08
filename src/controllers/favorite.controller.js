const Favorite = require('../models/Favorite.model');
const Property = require('../models/Property.model');
const ResponseHandler = require('../utils/responseHandler');

exports.addToFavorites = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    const property = await Property.findById(propertyId);
    if (!property) {
      return ResponseHandler.error(res, 'Property not found', 404);
    }

    const existingFavorite = await Favorite.findOne({
      buyer: req.user.id,
      property: propertyId
    });

    if (existingFavorite) {
      return ResponseHandler.error(res, 'Property already in favorites', 400);
    }

    const favorite = await Favorite.create({
      buyer: req.user.id,
      property: propertyId
    });

    const populatedFavorite = await Favorite.findById(favorite._id)
      .populate('property');

    return ResponseHandler.success(
      res,
      populatedFavorite,
      'Property added to favorites',
      201
    );
  } catch (error) {
    next(error);
  }
};

exports.getFavorites = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const favorites = await Favorite.find({ buyer: req.user.id })
      .populate({
        path: 'property',
        populate: {
          path: 'seller',
          select: 'name email companyName'
        }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Favorite.countDocuments({ buyer: req.user.id });

    return ResponseHandler.paginated(
      res,
      favorites,
      page,
      limit,
      total,
      'Favorites fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

exports.removeFromFavorites = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    const favorite = await Favorite.findOneAndDelete({
      buyer: req.user.id,
      property: propertyId
    });

    if (!favorite) {
      return ResponseHandler.error(res, 'Favorite not found', 404);
    }

    return ResponseHandler.success(res, null, 'Property removed from favorites');
  } catch (error) {
    next(error);
  }
};

exports.checkFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    const favorite = await Favorite.findOne({
      buyer: req.user.id,
      property: propertyId
    });

    return ResponseHandler.success(
      res,
      { isFavorite: !!favorite },
      'Favorite status checked'
    );
  } catch (error) {
    next(error);
  }
};