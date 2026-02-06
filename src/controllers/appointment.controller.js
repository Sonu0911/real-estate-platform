const { validationResult } = require('express-validator');
const Appointment = require('../models/Appointment.model');
const Property = require('../models/Property.model');
const User = require('../models/User.model');
const ResponseHandler = require('../utils/responseHandler');
const notificationService = require('../services/notification.service');
const { APPOINTMENT_STATUS, USER_ROLES } = require('../utils/constants');

/**
 * @desc    Create appointment
 * @route   POST /api/appointments
 * @access  Private (Buyer)
 */
exports.createAppointment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return ResponseHandler.error(res, 'Validation failed', 400, errors.array());
    }

    const { propertyId, type, scheduledDate, scheduledTime, buyerNotes } = req.body;

    // Check if property exists
    const property = await Property.findById(propertyId).populate('seller');
    if (!property) {
      return ResponseHandler.error(res, 'Property not found', 404);
    }

    // Check if property is approved
    if (property.status !== 'approved') {
      return ResponseHandler.error(res, 'Cannot book appointment for non-approved property', 400);
    }

    // Create appointment
    const appointment = await Appointment.create({
      buyer: req.user.id,
      seller: property.seller._id,
      property: propertyId,
      type,
      scheduledDate,
      scheduledTime,
      buyerNotes,
      meetingLink: type === 'video_call' ? `https://meet.example.com/${Date.now()}` : null
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone companyName')
      .populate('property', 'title location configuration price');

    // Send notifications
    await notificationService.notifyAppointmentScheduled(
      populatedAppointment,
      req.user,
      property.seller
    );

    return ResponseHandler.success(
      res,
      populatedAppointment,
      'Appointment scheduled successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all appointments (buyer/seller specific)
 * @route   GET /api/appointments
 * @access  Private
 */
exports.getAppointments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;

    const query = {};

    // Filter based on role
    if (req.user.role === USER_ROLES.BUYER) {
      query.buyer = req.user.id;
    } else if (req.user.role === USER_ROLES.SELLER) {
      query.seller = req.user.id;
    }

    if (status) query.status = status;
    if (type) query.type = type;

    const skip = (page - 1) * limit;

    const appointments = await Appointment.find(query)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone companyName')
      .populate('property', 'title location configuration price media')
      .sort({ scheduledDate: -1, createdAt: -1 })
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
 * @desc    Get appointment by ID
 * @route   GET /api/appointments/:id
 * @access  Private
 */
exports.getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone companyName')
      .populate('property', 'title location configuration price media');

    if (!appointment) {
      return ResponseHandler.error(res, 'Appointment not found', 404);
    }

    // Check authorization
    if (
      appointment.buyer._id.toString() !== req.user.id &&
      appointment.seller._id.toString() !== req.user.id &&
      req.user.role !== USER_ROLES.ADMIN
    ) {
      return ResponseHandler.error(res, 'Not authorized to view this appointment', 403);
    }

    return ResponseHandler.success(res, appointment, 'Appointment fetched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update appointment status
 * @route   PUT /api/appointments/:id/status
 * @access  Private (Buyer/Seller)
 */
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, notes, cancellationReason } = req.body;

    const appointment = await Appointment.findById(req.params.id)
      .populate('buyer', 'name email')
      .populate('seller', 'name email');

    if (!appointment) {
      return ResponseHandler.error(res, 'Appointment not found', 404);
    }

    // Check authorization
    const isBuyer = appointment.buyer._id.toString() === req.user.id;
    const isSeller = appointment.seller._id.toString() === req.user.id;

    if (!isBuyer && !isSeller && req.user.role !== USER_ROLES.ADMIN) {
      return ResponseHandler.error(res, 'Not authorized to update this appointment', 403);
    }

    // Update status
    appointment.status = status;

    if (status === APPOINTMENT_STATUS.CANCELLED) {
      appointment.cancelledBy = req.user.id;
      if (cancellationReason) {
        appointment.cancellationReason = cancellationReason;
      }
    }

    // Add notes
    if (notes) {
      if (isBuyer) {
        appointment.buyerNotes = notes;
      } else if (isSeller) {
        appointment.sellerNotes = notes;
      }
    }

    await appointment.save();

    // Send notification
    await notificationService.notifyAppointmentUpdated(
      appointment,
      appointment.buyer,
      appointment.seller,
      isBuyer ? 'buyer' : 'seller'
    );

    return ResponseHandler.success(res, appointment, 'Appointment updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reschedule appointment
 * @route   PUT /api/appointments/:id/reschedule
 * @access  Private (Buyer/Seller)
 */
exports.rescheduleAppointment = async (req, res, next) => {
  try {
    const { scheduledDate, scheduledTime } = req.body;

    if (!scheduledDate || !scheduledTime) {
      return ResponseHandler.error(res, 'Scheduled date and time are required', 400);
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('buyer', 'name email')
      .populate('seller', 'name email');

    if (!appointment) {
      return ResponseHandler.error(res, 'Appointment not found', 404);
    }

    // Check authorization
    const isBuyer = appointment.buyer._id.toString() === req.user.id;
    const isSeller = appointment.seller._id.toString() === req.user.id;

    if (!isBuyer && !isSeller) {
      return ResponseHandler.error(res, 'Not authorized to reschedule this appointment', 403);
    }

    appointment.scheduledDate = scheduledDate;
    appointment.scheduledTime = scheduledTime;
    appointment.status = APPOINTMENT_STATUS.RESCHEDULED;

    await appointment.save();

    // Send notification
    await notificationService.notifyAppointmentUpdated(
      appointment,
      appointment.buyer,
      appointment.seller,
      isBuyer ? 'buyer' : 'seller'
    );

    return ResponseHandler.success(res, appointment, 'Appointment rescheduled successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get appointment statistics
 * @route   GET /api/appointments/stats
 * @access  Private
 */
exports.getAppointmentStats = async (req, res, next) => {
  try {
    const query = {};
    
    if (req.user.role === USER_ROLES.BUYER) {
      query.buyer = req.user.id;
    } else if (req.user.role === USER_ROLES.SELLER) {
      query.seller = req.user.id;
    }

    const stats = await Appointment.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await Appointment.countDocuments(query);
    const upcoming = await Appointment.countDocuments({
      ...query,
      scheduledDate: { $gte: new Date() },
      status: APPOINTMENT_STATUS.SCHEDULED
    });

    const formattedStats = {
      total,
      upcoming,
      byStatus: stats.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {})
    };

    return ResponseHandler.success(res, formattedStats, 'Appointment statistics fetched successfully');
  } catch (error) {
    next(error);
  }
};