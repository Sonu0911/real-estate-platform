const ResponseHandler = require('../utils/responseHandler');
const { USER_ROLES, SELLER_STATUS } = require('../utils/constants');

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return ResponseHandler.error(
        res,
        `User role '${req.user.role}' is not authorized to access this route`,
        403
      );
    }
    next();
  };
};

exports.checkSellerPaidStatus = (req, res, next) => {
  if (req.user.role === USER_ROLES.SELLER && !req.user.isPaid) {
    return ResponseHandler.error(
      res,
      'You must complete payment before creating property listings',
      403
    );
  }
  next();
};

exports.checkSellerApproved = (req, res, next) => {
  if (req.user.role === USER_ROLES.SELLER && req.user.isApproved !== SELLER_STATUS.APPROVED) {
    return ResponseHandler.error(
      res,
      'Your seller account is not approved yet. Please wait for admin approval.',
      403
    );
  }
  next();
};