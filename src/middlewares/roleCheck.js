// src/middlewares/roleCheck.js - Role-based access control

// Specific roles ke liye access
exports.authorize = (...roles) => {
  return (req, res, next) => {
    // Agar user ka role allowed roles me nahi hai
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

// Seller ke liye - Paid check karo
exports.checkSellerPaid = (req, res, next) => {
  if (req.user.role === 'seller' && !req.user.isPaid) {
    return res.status(403).json({
      success: false,
      message: 'Please complete your registration payment to list properties'
    });
  }
  next();
};

// Seller ko admin ne approve kiya hai ya nahi
exports.checkSellerApproved = (req, res, next) => {
  if (req.user.role === 'seller' && !req.user.isApproved) {
    return res.status(403).json({
      success: false,
      message: 'Your seller account is pending admin approval'
    });
  }
  next();
};