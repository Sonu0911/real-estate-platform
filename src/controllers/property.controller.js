const { validationResult } = require("express-validator");
const Property = require("../models/Property.model.js");
const ResponseHandler = require("../utils/responseHandler");
const { PROPERTY_STATUS, USER_ROLES } = require("../utils/constants");
const User = require("../models/User.model");
exports.createProperty = async (req, res) => {
  try {
    const sellerId = req.user._id;

    // Check if seller is approved

    const seller = await User.findById(sellerId);

    if (!seller.isPaid) {
      return res.status(403).json({
        status: "error",
        message: "Please complete payment to create properties",
      });
    }

    if (seller.isApproved !== "approved") {
      return res.status(403).json({
        status: "error",
        message: "Your seller account is not approved yet",
      });
    }

    // Parse JSON strings from form data
    const location = JSON.parse(req.body.location);
    const amenities = JSON.parse(req.body.amenities);
    const budgetRange = JSON.parse(req.body.budgetRange);
    const area = JSON.parse(req.body.area);

    // Get Cloudinary URLs from uploaded files
    const images = req.files ? req.files.map((file) => file.path) : [];

    // Create property
    const property = await Property.create({
      title: req.body.title,
      description: req.body.description,
      price: req.body.price,
      configuration: req.body.configuration,
      propertyType: req.body.propertyType,
      possessionDate: req.body.possessionDate,
      furnishingStatus: req.body.furnishingStatus,
      seller: sellerId,
      location,
      amenities,
      budgetRange,
      area,
      media: {
        images,
        videos: [],
      },
    });

    res.status(201).json({
      status: "success",
      message: "Property created successfully. Waiting for admin approval.",
      data: property,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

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
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const query = { status: PROPERTY_STATUS.APPROVED, isActive: true };

    if (city) query["location.city"] = new RegExp(city, "i");
    if (locality) query["location.locality"] = new RegExp(locality, "i");
    if (state) query["location.state"] = new RegExp(state, "i");
    if (configuration) query.configuration = configuration;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (propertyType) query.propertyType = propertyType;
    if (furnishingStatus) query.furnishingStatus = furnishingStatus;

    if (search) {
      query.$or = [
        { title: new RegExp(search, "i") },
        { description: new RegExp(search, "i") },
        { "location.city": new RegExp(search, "i") },
        { "location.locality": new RegExp(search, "i") },
      ];
    }

    const skip = (page - 1) * limit;

    const sort = {};
    sort.isPremium = -1;
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    const properties = await Property.find(query)
      .populate("seller", "name email companyName phone")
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
      "Properties fetched successfully",
    );
  } catch (error) {
    next(error);
  }
};

exports.getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate(
      "seller",
      "name email companyName phone",
    );

    if (!property) {
      return ResponseHandler.error(res, "Property not found", 404);
    }

    if (
      property.status !== PROPERTY_STATUS.APPROVED &&
      (!req.user ||
        (req.user.id !== property.seller._id.toString() &&
          req.user.role !== USER_ROLES.ADMIN))
    ) {
      return ResponseHandler.error(res, "Property not available", 404);
    }

    return ResponseHandler.success(
      res,
      property,
      "Property fetched successfully",
    );
  } catch (error) {
    next(error);
  }
};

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
      "Your properties fetched successfully",
    );
  } catch (error) {
    next(error);
  }
};

exports.updateProperty = async (req, res, next) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return ResponseHandler.error(res, "Property not found", 404);
    }

    if (
      property.seller.toString() !== req.user.id &&
      req.user.role !== USER_ROLES.ADMIN
    ) {
      return ResponseHandler.error(
        res,
        "Not authorized to update this property",
        403,
      );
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
      furnishingStatus,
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
    if (isPremium !== undefined) updateData.isPremium = isPremium === "true";
    if (area) updateData.area = JSON.parse(area);
    if (propertyType) updateData.propertyType = propertyType;
    if (furnishingStatus) updateData.furnishingStatus = furnishingStatus;

    if (req.files) {
      if (!updateData.media) updateData.media = property.media;

      if (req.files.images) {
        updateData.media.images = req.files.images.map(
          (file) => `/uploads/${file.filename}`,
        );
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

    if (property.status === PROPERTY_STATUS.REJECTED) {
      updateData.status = PROPERTY_STATUS.PENDING;
      updateData.rejectionReason = null;
    }

    property = await Property.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("seller", "name email companyName");

    return ResponseHandler.success(
      res,
      property,
      "Property updated successfully",
    );
  } catch (error) {
    next(error);
  }
};

exports.deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return ResponseHandler.error(res, "Property not found", 404);
    }

    if (
      property.seller.toString() !== req.user.id &&
      req.user.role !== USER_ROLES.ADMIN
    ) {
      return ResponseHandler.error(
        res,
        "Not authorized to delete this property",
        403,
      );
    }

    property.isActive = false;
    await property.save();

    return ResponseHandler.success(res, null, "Property deleted successfully");
  } catch (error) {
    next(error);
  }
};

exports.getPropertyStats = async (req, res, next) => {
  try {
    const stats = await Property.aggregate([
      { $match: { seller: req.user._id } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const total = await Property.countDocuments({ seller: req.user.id });
    const premium = await Property.countDocuments({
      seller: req.user.id,
      isPremium: true,
    });

    const formattedStats = {
      total,
      premium,
      byStatus: stats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {}),
    };

    return ResponseHandler.success(
      res,
      formattedStats,
      "Property statistics fetched successfully",
    );
  } catch (error) {
    next(error);
  }
};

// Compare multiple properties
exports.compareProperties = async (req, res) => {
  try {
    const { propertyIds } = req.body;

    if (!propertyIds || !Array.isArray(propertyIds)) {
      return res.status(400).json({
        status: "error",
        message: "Property IDs array is required",
      });
    }

    if (propertyIds.length < 2 || propertyIds.length > 3) {
      return res.status(400).json({
        status: "error",
        message: "Please select 2-3 properties to compare",
      });
    }

    // Fetch properties
    const properties = await Property.find({
      _id: { $in: propertyIds },
      status: "approved",
    }).populate("seller", "name companyName phone email");

    if (properties.length !== propertyIds.length) {
      return res.status(404).json({
        status: "error",
        message: "One or more properties not found",
      });
    }

    // Format comparison data
    const comparison = {
      properties: properties.map((prop) => ({
        id: prop._id,
        title: prop.title,
        price: prop.price,
        pricePerSqft: Math.round(prop.price / prop.area.value),
        configuration: prop.configuration,
        propertyType: prop.propertyType,
        area: prop.area,
        location: prop.location,
        amenities: prop.amenities,
        furnishingStatus: prop.furnishingStatus,
        possessionDate: prop.possessionDate,
        seller: prop.seller,
        image: prop.media?.images?.[0] || null,
      })),
      comparedAt: new Date(),
    };

    res.status(200).json({
      status: "success",
      data: comparison,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};
