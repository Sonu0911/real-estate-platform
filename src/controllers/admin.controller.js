const User = require('../models/User.model');
const Property = require('../models/Property.model');
const Appointment = require('../models/Appointment.model');
const Notification = require('../models/Notification.model');
const ResponseHandler = require('../utils/responseHandler');
const notificationService = require('../services/notification.service');
const { USER_ROLES, PROPERTY_STATUS, SELLER_STATUS } = require('../utils/constants');

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, isApproved, page = 1, limit = 20, search } = req.query;

    const query = {};
    if (role) query.role = role;
    if (isApproved) query.isApproved = isApproved;
    
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    return ResponseHandler.paginated(
      res,
      users,
      page,
      limit,
      total,
      'Users fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/admin/users/:id
 * @access  Private (Admin)
 */
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return ResponseHandler.error(res, 'User not found', 404);
    }

    // Get additional stats based on role
    let stats = {};
    
    if (user.role === USER_ROLES.SELLER) {
      const propertyCount = await Property.countDocuments({ seller: user._id });
      const approvedProperties = await Property.countDocuments({ 
        seller: user._id, 
        status: PROPERTY_STATUS.APPROVED 
      });
      stats.properties = {
        total: propertyCount,
        approved: approvedProperties
      };
    } else if (user.role === USER_ROLES.BUYER) {
      const appointmentCount = await Appointment.countDocuments({ buyer: user._id });
      stats.appointments = appointmentCount;
    }

    return ResponseHandler.success(
      res,
      { user, stats },
      'User details fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve/Block seller account
 * @route   PUT /api/admin/sellers/:id/approval
 * @access  Private (Admin)
 */
exports.updateSellerStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' or 'blocked'

    if (!status || ![SELLER_STATUS.APPROVED, SELLER_STATUS.BLOCKED].includes(status)) {
      return ResponseHandler.error(res, 'Invalid status. Use "approved" or "blocked"', 400);
    }

    const seller = await User.findById(req.params.id);

    if (!seller) {
      return ResponseHandler.error(res, 'Seller not found', 404);
    }

    if (seller.role !== USER_ROLES.SELLER) {
      return ResponseHandler.error(res, 'User is not a seller', 400);
    }

    seller.isApproved = status;
    await seller.save();

    // Send notification
    await notificationService.createNotification(
      seller._id,
      status === SELLER_STATUS.APPROVED ? 'account_approved' : 'account_blocked',
      status === SELLER_STATUS.APPROVED ? 'Account Approved' : 'Account Blocked',
      status === SELLER_STATUS.APPROVED 
        ? 'Your seller account has been approved. You can now create property listings.'
        : 'Your seller account has been blocked by admin.',
      null,
      { email: true, sms: true }
    );

    return ResponseHandler.success(
      res,
      seller,
      `Seller ${status === SELLER_STATUS.APPROVED ? 'approved' : 'blocked'} successfully`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all properties (for admin review)
 * @route   GET /api/admin/properties
 * @access  Private (Admin)
 */
exports.getAllPropertiesAdmin = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20, search } = req.query;

    const query = {};
    if (status) query.status = status;
    
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { 'location.city': new RegExp(search, 'i') },
        { 'location.locality': new RegExp(search, 'i') }
      ];
    }

    const skip = (page - 1) * limit;

    const properties = await Property.find(query)
      .populate('seller', 'name email companyName phone')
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
      'Properties fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve/Reject property
 * @route   PUT /api/admin/properties/:id/approval
 * @access  Private (Admin)
 */
exports.updatePropertyStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!status || ![PROPERTY_STATUS.APPROVED, PROPERTY_STATUS.REJECTED].includes(status)) {
      return ResponseHandler.error(res, 'Invalid status. Use "approved" or "rejected"', 400);
    }

    if (status === PROPERTY_STATUS.REJECTED && !rejectionReason) {
      return ResponseHandler.error(res, 'Rejection reason is required', 400);
    }

    const property = await Property.findById(req.params.id).populate('seller');

    if (!property) {
      return ResponseHandler.error(res, 'Property not found', 404);
    }

    property.status = status;
    if (status === PROPERTY_STATUS.REJECTED) {
      property.rejectionReason = rejectionReason;
    }

    await property.save();

    // Send notification to seller
    await notificationService.notifyPropertyStatus(
      property,
      property.seller,
      status,
      rejectionReason
    );

    return ResponseHandler.success(
      res,
      property,
      `Property ${status} successfully`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all appointments (admin view)
 * @route   GET /api/admin/appointments
 * @access  Private (Admin)
 */
exports.getAllAppointments = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;

    const skip = (page - 1) * limit;

    const appointments = await Appointment.find(query)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone companyName')
      .populate('property', 'title location configuration price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Appointment.countDocuments(query);

    return ResponseHandler.paginated(
      res,
      appointments,
      page,
      limit,
      total,
      'Appointments fetched successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    // User stats
    const totalUsers = await User.countDocuments();
    const buyers = await User.countDocuments({ role: USER_ROLES.BUYER });
    const sellers = await User.countDocuments({ role: USER_ROLES.SELLER });
    const admins = await User.countDocuments({ role: USER_ROLES.ADMIN });
    const pendingSellers = await User.countDocuments({ 
      role: USER_ROLES.SELLER, 
      isApproved: SELLER_STATUS.PENDING 
    });

    // Property stats
    const totalProperties = await Property.countDocuments();
    const approvedProperties = await Property.countDocuments({ 
      status: PROPERTY_STATUS.APPROVED 
    });
    const pendingProperties = await Property.countDocuments({ 
      status: PROPERTY_STATUS.PENDING 
    });
    const rejectedProperties = await Property.countDocuments({ 
      status: PROPERTY_STATUS.REJECTED 
    });
    const premiumProperties = await Property.countDocuments({ 
      isPremium: true, 
      status: PROPERTY_STATUS.APPROVED 
    });

    // Appointment stats
    const totalAppointments = await Appointment.countDocuments();
    const scheduledAppointments = await Appointment.countDocuments({ 
      status: 'scheduled',
      scheduledDate: { $gte: new Date() }
    });
    const completedAppointments = await Appointment.countDocuments({ 
      status: 'completed' 
    });

    // Recent activities
    const recentUsers = await User.find()
      .select('name email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentProperties = await Property.find()
      .select('title status createdAt')
      .populate('seller', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    const stats = {
      users: {
        total: totalUsers,
        buyers,
        sellers,
        admins,
        pendingSellers
      },
      properties: {
        total: totalProperties,
        approved: approvedProperties,
        pending: pendingProperties,
        rejected: rejectedProperties,
        premium: premiumProperties
      },
      appointments: {
        total: totalAppointments,
        scheduled: scheduledAppointments,
        completed: completedAppointments
      },
      recentActivity: {
        users: recentUsers,
        properties: recentProperties
      }
    };

    return ResponseHandler.success(res, stats, 'Dashboard statistics fetched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Deactivate/Activate user
 * @route   PUT /api/admin/users/:id/status
 * @access  Private (Admin)
 */
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return ResponseHandler.error(res, 'User not found', 404);
    }

    if (user.role === USER_ROLES.ADMIN) {
      return ResponseHandler.error(res, 'Cannot deactivate admin user', 400);
    }

    user.isActive = !user.isActive;
    await user.save();

    return ResponseHandler.success(
      res,
      user,
      `User ${user.isActive ? 'activated' : 'deactivated'} successfully`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get platform analytics
 * @route   GET /api/admin/analytics
 * @access  Private (Admin)
 */
exports.getAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }

    // Properties by configuration
    const propertiesByConfig = await Property.aggregate([
      { $match: { status: PROPERTY_STATUS.APPROVED, ...dateFilter } },
      {
        $group: {
          _id: '$configuration',
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' }
        }
      }
    ]);

    // Properties by city
    const propertiesByCity = await Property.aggregate([
      { $match: { status: PROPERTY_STATUS.APPROVED, ...dateFilter } },
      {
        $group: {
          _id: '$location.city',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Appointments by type
    const appointmentsByType = await Appointment.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    // Growth metrics
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const newUsersLast30Days = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    const newPropertiesLast30Days = await Property.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    const analytics = {
      propertiesByConfiguration: propertiesByConfig,
      propertiesByCity,
      appointmentsByType,
      growth: {
        newUsersLast30Days,
        newPropertiesLast30Days
      }
    };

    return ResponseHandler.success(res, analytics, 'Analytics fetched successfully');
  } catch (error) {
    next(error);
  }
};