const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { protect } = require('../middlewares/auth.middleware')

// Create review (authenticated users only)
router.post('/', protect, reviewController.createReview);

// Get reviews for a property (public)
router.get('/property/:propertyId', reviewController.getPropertyReviews);

// Update review (owner only)
router.put('/:reviewId', protect, reviewController.updateReview);

// Delete review (owner or admin)
router.delete('/:reviewId', protect, reviewController.deleteReview);

// Mark review as helpful
router.post('/:reviewId/helpful', reviewController.markHelpful);

module.exports = router;