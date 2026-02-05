// src/controllers/propertyController.js - Property management

const Property = require('../models/Property');
const ApiResponse = require('../utils/response');
const notificationService = require('../services/notificationService');

// Create new property (Seller only)
exports.createProperty = async (req, res, next) => {
  try {
    const {
      title, description, price, configuration,
      location, budgetRange, possessionDate,
      amenities, sampleFlatVideo, buildingVideo,
      isPremium
    } = req.body;

    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => `/uploads/properties/${file.filename}`);
    }
    // Agar body me bhi images array hai to merge karo
    if (req.body.images) {
      images = [...images, ...req.body.images];
    }

    // Property create karo aur seller ID automatically add karo
    const property = await Property.create({
      title,
      description,
      price,
      configuration,
      location,
      budgetRange,
      possessionDate,
      amenities,
      sampleFlatVideo,
      buildingVideo,
      images,
      isPremium: isPremium || false,
      seller: req.user._id, // Logged in seller
      status: 'pending' // Admin approval ke liye
    });

    return ApiResponse.success(res, { property }, 'Property created successfully. Waiting for admin approval.', 201);

  } catch (error) {
    next(error);
  }
};

// Get all properties (Public - No auth required)
exports.getAllProperties = async (req, res, next) => {
  try {
    const {
      city, locality, configuration, minPrice, maxPrice,
      possessionFrom, possessionTo, page = 1, limit = 20,
      sortBy = 'createdAt', sortOrder = 'desc'
    } = req.query;

    // Filter object banao
    const filter = {
      status: 'approved' // Sirf approved properties dikhao
    };

    // Location filter
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (locality) filter['location.locality'] = new RegExp(locality, 'i');

    // Configuration filter
    if (configuration) filter.configuration = configuration;

    // Price range filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Possession date filter
    if (possessionFrom || possessionTo) {
      filter.possessionDate = {};
      if (possessionFrom) filter.possessionDate.$gte = new Date(possessionFrom);
      if (possessionTo) filter.possessionDate.$lte = new Date(possessionTo);
    }

    // Sorting object
    const sort = {};
    
    // Premium properties ko pehle dikhao
    if (sortBy === 'createdAt') {
      sort.isPremium = -1; // Premium first
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    } else {
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Query execute karo
    const properties = await Property.find(filter)
      .populate('seller', 'name email phone')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    // Total count
    const total = await Property.countDocuments(filter);

    return ApiResponse.success(res, {
      properties,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      }
    }, 'Properties fetched successfully');

  } catch (error) {
    next(error);
  }
};

// Get single property by ID
exports.getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('seller', 'name email phone');

    if (!property) {
      return ApiResponse.error(res, 'Property not found', 404);
    }

    return ApiResponse.success(res, { property }, 'Property fetched successfully');

  } catch (error) {
    next(error);
  }
};

// Get seller's own properties
exports.getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ seller: req.user._id })
      .sort({ createdAt: -1 });

    return ApiResponse.success(res, { properties }, 'Your properties fetched successfully');

  } catch (error) {
    next(error);
  }
};

// Update property (Seller - Own property only)
exports.updateProperty = async (req, res, next) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return ApiResponse.error(res, 'Property not found', 404);
    }

    // Check ownership
    if (property.seller.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Not authorized to update this property', 403);
    }

    // Update property
    property = await Property.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        status: 'pending' // Update ke baad dobara approval chahiye
      },
      { new: true, runValidators: true }
    );

    return ApiResponse.success(res, { property }, 'Property updated successfully. Pending admin approval.');

  } catch (error) {
    next(error);
  }
};

// Delete property (Seller - Own property only)
exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return ApiResponse.error(res, 'Property not found', 404);
    }

    // Check ownership
    if (property.seller.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Not authorized to delete this property', 403);
    }

    await property.deleteOne();

    return ApiResponse.success(res, {}, 'Property deleted successfully');

  } catch (error) {
    next(error);
  }
};

// Admin: Get all properties (including pending)
exports.getAllPropertiesAdmin = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const properties = await Property.find(filter)
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Property.countDocuments(filter);

    return ApiResponse.success(res, {
      properties,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      }
    }, 'Properties fetched successfully');

  } catch (error) {
    next(error);
  }
};

// Admin: Approve property
exports.approveProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    ).populate('seller', 'name email');

    if (!property) {
      return ApiResponse.error(res, 'Property not found', 404);
    }

    // Notification bhejo seller ko
    await notificationService.sendNotification({
      user: property.seller._id,
      type: 'property_approved',
      message: `Your property "${property.title}" has been approved and is now live!`,
      property: property._id
    });

    return ApiResponse.success(res, { property }, 'Property approved successfully');

  } catch (error) {
    next(error);
  }
};

// Admin: Reject property
exports.rejectProperty = async (req, res, next) => {
  try {
    const { adminRemarks } = req.body;

    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'rejected',
        adminRemarks: adminRemarks || 'Property does not meet our guidelines'
      },
      { new: true }
    ).populate('seller', 'name email');

    if (!property) {
      return ApiResponse.error(res, 'Property not found', 404);
    }

    // Notification bhejo seller ko
    await notificationService.sendNotification({
      user: property.seller._id,
      type: 'property_rejected',
      message: `Your property "${property.title}" has been rejected. Reason: ${property.adminRemarks}`,
      property: property._id
    });

    return ApiResponse.success(res, { property }, 'Property rejected successfully');

  } catch (error) {
    next(error);
  }
};