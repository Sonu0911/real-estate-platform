const { validationResult } = require('express-validator');
const Property = require('../models/Property.model');
const User = require('../models/User.model');
const ResponseHandler = require('../utils/responseHandler');
const { PROPERTY_STATUS, USER_ROLES } = require('../utils/constants');

/**
 * @desc    Create new property
 * @route   POST /api/properties
 * @access  Private (Seller only)
 */
exports.createProperty = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return ResponseHandler.error(res, 'Validation failed', 400, errors.array());
    }

    const {
      title,
      description,
      price,
      configuration,
      location,
      budgetRange,
      possessionDate,
      amenities,
      isPremium,
      area,
      propertyType,
      furnishingStatus
    } = req.body;

    // Handle file uploads
    const media = {
      images: [],
      sampleFlatVideo: null,
      buildingVideo: null,
      localityVideo: null
    };

    if (req.files) {
      if (req.files.images) {
        media.images = req.files.images.map(file => `/uploads/${file.filename}`);
      }
      if (req.files.sampleFlatVideo && req.files.sampleFlatVideo[0]) {
        media.sampleFlatVideo = `/uploads/${req.files.sampleFlatVideo[0].filename}`;
      }
      if (req.files.buildingVideo && req.files.buildingVideo[0]) {
        media.buildingVideo = `/uploads/${req.files.buildingVideo[0].filename}`;
      }
      if (req.files.localityVideo && req.files.localityVideo[0]) {
        media.localityVideo = `/uploads/${req.files.localityVideo[0].filename}`;
      }
    }

    const property = await Property.create({
      seller: req.user.id,
      title,
      description,
      price,
      configuration,
      location: JSON.parse(location),
      budgetRange: budgetRange ? JSON.parse(budgetRange) : { min: price, max: price },
      possessionDate,
      amenities: amenities ? JSON.parse(amenities) : [],
      media,
      isPremium: isPremium === 'true',
      area: area ? JSON.parse(area) : undefined,
      propertyType,
      furnishingStatus,
      status: PROPERTY_STATUS.PENDING
    });

    const populatedProperty = await Property.findById(property._id).populate('seller', 'name email companyName');

    return ResponseHandler.success(
      res,
      populatedProperty,
      'Property created successfully. Waiting for admin approval.',
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all properties (with filters)
 * @route   GET /api/properties
 * @access  Public
 */
exports.getAllProperties = async (req, res, next) => {
  try {
    const {
      city,
      locality,
      state,
      configuration,
      minPrice,
      maxPrice,
      propertyType,
      furnishingStatus,
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { status: PROPERTY_STATUS.APPROVED, isActive: true };

    // Location filters
    if (city) query['location.city'] = new RegExp(city, 'i');
    if (locality) query['location.locality'] = new RegExp(locality, 'i');
    if (state) query['location.state'] = new RegExp(state, 'i');

    // Configuration filter
    if (configuration) query.configuration = configuration;

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Property type filter
    if (propertyType) query.propertyType = propertyType;

    // Furnishing status filter
    if (furnishingStatus) query.furnishingStatus = furnishingStatus;

    // Search filter
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'location.city': new RegExp(search, 'i') },
        { 'location.locality': new RegExp(search, 'i') }
      ];
    }

    const skip = (page - 1) * limit;

    // Sort: Premium listings first, then by sortBy field
    const sort = {};
    sort.isPremium = -1; // Premium first
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const properties = await Property.find(query)
      .populate('seller', 'name email companyName phone')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Property.countDocuments(query);

    return ResponseHandler.paginated(
      res,
      properties,
      page,
      limit,
      total,
      'Properties fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single property
 * @route   GET /api/properties/:id
 * @access  Public
 */
exports.getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('seller', 'name email companyName phone');

    if (!property) {
      return ResponseHandler.error(res, 'Property not found', 404);
    }

    // Only show approved properties to public
    if (property.status !== PROPERTY_STATUS.APPROVED && 
        (!req.user || (req.user.id !== property.seller._id.toString() && req.user.role !== USER_ROLES.ADMIN))) {
      return ResponseHandler.error(res, 'Property not available', 404);
    }

    return ResponseHandler.success(res, property, 'Property fetched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get seller's own properties
 * @route   GET /api/properties/my-properties
 * @access  Private (Seller)
 */
exports.getMyProperties = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const query = { seller: req.user.id };
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    const properties = await Property.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Property.countDocuments(query);

    return ResponseHandler.paginated(
      res,
      properties,
      page,
      limit,
      total,
      'Your properties fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update property
 * @route   PUT /api/properties/:id
 * @access  Private (Seller - own property)
 */
exports.updateProperty = async (req, res, next) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return ResponseHandler.error(res, 'Property not found', 404);
    }

    // Check ownership
    if (property.seller.toString() !== req.user.id && req.user.role !== USER_ROLES.ADMIN) {
      return ResponseHandler.error(res, 'Not authorized to update this property', 403);
    }

    const {
      title,
      description,
      price,
      configuration,
      location,
      budgetRange,
      possessionDate,
      amenities,
      isPremium,
      area,
      propertyType,
      furnishingStatus
    } = req.body;

    const updateData = {};
    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (price) updateData.price = price;
    if (configuration) updateData.configuration = configuration;
    if (location) updateData.location = JSON.parse(location);
    if (budgetRange) updateData.budgetRange = JSON.parse(budgetRange);
    if (possessionDate) updateData.possessionDate = possessionDate;
    if (amenities) updateData.amenities = JSON.parse(amenities);
    if (isPremium !== undefined) updateData.isPremium = isPremium === 'true';
    if (area) updateData.area = JSON.parse(area);
    if (propertyType) updateData.propertyType = propertyType;
    if (furnishingStatus) updateData.furnishingStatus = furnishingStatus;

    // Handle file uploads
    if (req.files) {
      if (!updateData.media) updateData.media = property.media;
      
      if (req.files.images) {
        updateData.media.images = req.files.images.map(file => `/uploads/${file.filename}`);
      }
      if (req.files.sampleFlatVideo && req.files.sampleFlatVideo[0]) {
        updateData.media.sampleFlatVideo = `/uploads/${req.files.sampleFlatVideo[0].filename}`;
      }
      if (req.files.buildingVideo && req.files.buildingVideo[0]) {
        updateData.media.buildingVideo = `/uploads/${req.files.buildingVideo[0].filename}`;
      }
      if (req.files.localityVideo && req.files.localityVideo[0]) {
        updateData.media.localityVideo = `/uploads/${req.files.localityVideo[0].filename}`;
      }
    }

    // If property was rejected and being updated, set to pending again
    if (property.status === PROPERTY_STATUS.REJECTED) {
      updateData.status = PROPERTY_STATUS.PENDING;
      updateData.rejectionReason = null;
    }

    property = await Property.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    ).populate('seller', 'name email companyName');

    return ResponseHandler.success(res, property, 'Property updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete property
 * @route   DELETE /api/properties/:id
 * @access  Private (Seller - own property or Admin)
 */
exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return ResponseHandler.error(res, 'Property not found', 404);
    }

    // Check ownership
    if (property.seller.toString() !== req.user.id && req.user.role !== USER_ROLES.ADMIN) {
      return ResponseHandler.error(res, 'Not authorized to delete this property', 403);
    }

    // Soft delete
    property.isActive = false;
    await property.save();

    return ResponseHandler.success(res, null, 'Property deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get property statistics for seller
 * @route   GET /api/properties/stats
 * @access  Private (Seller)
 */
exports.getPropertyStats = async (req, res, next) => {
  try {
    const stats = await Property.aggregate([
      { $match: { seller: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Property.countDocuments({ seller: req.user.id });
    const premium = await Property.countDocuments({ seller: req.user.id, isPremium: true });

    const formattedStats = {
      total,
      premium,
      byStatus: stats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {})
    };

    return ResponseHandler.success(res, formattedStats, 'Property statistics fetched successfully');
  } catch (error) {
    next(error);
  }
};