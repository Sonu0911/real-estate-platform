const multer = require('multer');
const path = require('path');
const ResponseHandler = require('../utils/responseHandler');

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Images
  if (file.fieldname === 'images') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for images'), false);
    }
  }
  // Videos
  else if (file.fieldname === 'sampleFlatVideo' || file.fieldname === 'buildingVideo' || file.fieldname === 'localityVideo') {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'), false);
    }
  }
  else {
    cb(null, true);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Property media upload
exports.uploadPropertyMedia = upload.fields([
  { name: 'images', maxCount: 10 },
  { name: 'sampleFlatVideo', maxCount: 1 },
  { name: 'buildingVideo', maxCount: 1 },
  { name: 'localityVideo', maxCount: 1 }
]);

// Single image upload
exports.uploadSingle = upload.single('image');

// Handle multer errors
exports.handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return ResponseHandler.error(res, 'File size too large. Maximum 50MB allowed', 400);
    }
    return ResponseHandler.error(res, err.message, 400);
  } else if (err) {
    return ResponseHandler.error(res, err.message, 400);
  }
  next();
};