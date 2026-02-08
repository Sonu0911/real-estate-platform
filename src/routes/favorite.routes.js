const express = require('express');
const {
  addToFavorites, getFavorites, removeFromFavorites, checkFavorite
} = require('../controllers/favorite.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/roleCheck.middleware');

const router = express.Router();

router.get('/', protect, authorize('buyer'), getFavorites);
router.post('/:propertyId', protect, authorize('buyer'), addToFavorites);
router.get('/check/:propertyId', protect, authorize('buyer'), checkFavorite);
router.delete('/:propertyId', protect, authorize('buyer'), removeFromFavorites);

module.exports = router;