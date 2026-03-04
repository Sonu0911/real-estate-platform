const mongoose = require("mongoose");
const Review = require("../models/Review.model");
const Property = require("../models/Property.model");

// Create review
exports.createReview = async (req, res) => {
  try {
    const { propertyId, rating, title, comment } = req.body;
    const userId = req.user._id;

    // Check if property exists
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        status: "error",
        message: "Property not found",
      });
    }

    // Check if user already reviewed this property
    const existingReview = await Review.findOne({
      property: propertyId,
      user: userId,
    });

    if (existingReview) {
      return res.status(400).json({
        status: "error",
        message: "You have already reviewed this property",
      });
    }

    // Create review
    const review = await Review.create({
      property: propertyId,
      user: userId,
      rating,
      title,
      comment,
    });

    // Populate user details
    await review.populate("user", "name");

    // Update property average rating
    await updatePropertyRating(propertyId);

    res.status(201).json({
      status: "success",
      message: "Review created successfully",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

// Get reviews for a property
exports.getPropertyReviews = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({ property: propertyId })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({ property: propertyId });

    // Calculate rating distribution
    const ratingDistribution = await Review.aggregate([
      { $match: { property: new mongoose.Types.ObjectId(propertyId) } },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      status: "success",
      data: {
        reviews,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
        ratingDistribution,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Update review
exports.updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, title, comment } = req.body;
    const userId = req.user._id;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        status: "error",
        message: "Review not found",
      });
    }

    // Check if user owns this review
    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({
        status: "error",
        message: "You can only update your own reviews",
      });
    }

    review.rating = rating || review.rating;
    review.title = title || review.title;
    review.comment = comment || review.comment;

    await review.save();
    await review.populate("user", "name");

    // Update property rating
    await updatePropertyRating(review.property);

    res.status(200).json({
      status: "success",
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

// Delete review
exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const userId = req.user._id;
    const userRole = req.user.role;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        status: "error",
        message: "Review not found",
      });
    }

    // Check if user owns this review or is admin
    if (review.user.toString() !== userId.toString() && userRole !== "admin") {
      return res.status(403).json({
        status: "error",
        message: "You can only delete your own reviews",
      });
    }

    const propertyId = review.property;
    await review.deleteOne();

    // Update property rating
    await updatePropertyRating(propertyId);

    res.status(200).json({
      status: "success",
      message: "Review deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Mark review as helpful
exports.markHelpful = async (req, res) => {
  try {
    const { reviewId } = req.params;

    const review = await Review.findByIdAndUpdate(
      reviewId,
      { $inc: { helpful: 1 } },
      { new: true }
    ).populate("user", "name");

    res.status(200).json({
      status: "success",
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

// Helper function to update property average rating
const updatePropertyRating = async (propertyId) => {
  try {
    const stats = await Review.aggregate([
      { $match: { property: new mongoose.Types.ObjectId(propertyId) } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await Property.findByIdAndUpdate(propertyId, {
        averageRating: Math.round(stats[0].averageRating * 10) / 10,
        totalReviews: stats[0].totalReviews,
      });
    } else {
      await Property.findByIdAndUpdate(propertyId, {
        averageRating: 0,
        totalReviews: 0,
      });
    }
  } catch (error) {
    console.error("Error updating property rating:", error);
  }
};