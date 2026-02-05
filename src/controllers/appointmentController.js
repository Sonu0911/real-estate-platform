// src/controllers/appointmentController.js - Appointment management

const Appointment = require('../models/Appointment');
const Property = require('../models/Property');
const ApiResponse = require('../utils/response');
const notificationService = require('../services/notificationService');

// Create appointment (Buyer only)
exports.createAppointment = async (req, res, next) => {
  try {
    const { propertyId, appointmentType, appointmentDate, message } = req.body;

    // Check if property exists
    const property = await Property.findById(propertyId).populate('seller');

    if (!property) {
      return ApiResponse.error(res, 'Property not found', 404);
    }

    if (property.status !== 'approved') {
      return ApiResponse.error(res, 'Cannot book appointment for unapproved property', 400);
    }

    // Appointment create karo
    const appointment = await Appointment.create({
      buyer: req.user._id,
      seller: property.seller._id,
      property: propertyId,
      appointmentType,
      appointmentDate,
      message,
      status: 'pending'
    });

    // Notification bhejo seller ko
    await notificationService.sendNotification({
      user: property.seller._id,
      type: 'appointment_created',
      message: `New ${appointmentType} appointment request for ${property.title}`,
      appointment: appointment._id,
      property: property._id
    });

    // Populate karke return karo
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone')
      .populate('property', 'title location price');

    return ApiResponse.success(res, { appointment: populatedAppointment }, 'Appointment requested successfully', 201);

  } catch (error) {
    next(error);
  }
};

// Get buyer's appointments
exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ buyer: req.user._id })
      .populate('seller', 'name email phone')
      .populate('property', 'title location price images')
      .sort({ createdAt: -1 });

    return ApiResponse.success(res, { appointments }, 'Your appointments fetched successfully');

  } catch (error) {
    next(error);
  }
};

// Get seller's appointments
exports.getSellerAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ seller: req.user._id })
      .populate('buyer', 'name email phone')
      .populate('property', 'title location price images')
      .sort({ createdAt: -1 });

    return ApiResponse.success(res, { appointments }, 'Appointments fetched successfully');

  } catch (error) {
    next(error);
  }
};

// Update appointment status (Seller only)
exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, sellerResponse } = req.body;

    let appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return ApiResponse.error(res, 'Appointment not found', 404);
    }

    // Check if seller owns this appointment
    if (appointment.seller.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Not authorized to update this appointment', 403);
    }

    // Update appointment
    appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, sellerResponse },
      { new: true }
    ).populate('buyer', 'name email phone')
     .populate('property', 'title');

    // Notification bhejo buyer ko
    await notificationService.sendNotification({
      user: appointment.buyer._id,
      type: `appointment_${status}`,
      message: `Your appointment for ${appointment.property.title} has been ${status}`,
      appointment: appointment._id
    });

    return ApiResponse.success(res, { appointment }, 'Appointment updated successfully');

  } catch (error) {
    next(error);
  }
};

// Cancel appointment (Buyer can cancel own)
exports.cancelAppointment = async (req, res, next) => {
  try {
    let appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return ApiResponse.error(res, 'Appointment not found', 404);
    }

    // Check if buyer owns this appointment
    if (appointment.buyer.toString() !== req.user._id.toString()) {
      return ApiResponse.error(res, 'Not authorized to cancel this appointment', 403);
    }

    // Cancel appointment
    appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    ).populate('seller', 'name email');

    // Notification bhejo seller ko
    await notificationService.sendNotification({
      user: appointment.seller._id,
      type: 'appointment_cancelled',
      message: `Appointment has been cancelled by the buyer`,
      appointment: appointment._id
    });

    return ApiResponse.success(res, { appointment }, 'Appointment cancelled successfully');

  } catch (error) {
    next(error);
  }
};

// Admin: Get all appointments
exports.getAllAppointmentsAdmin = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const appointments = await Appointment.find(filter)
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone')
      .populate('property', 'title location price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Appointment.countDocuments(filter);

    return ApiResponse.success(res, {
      appointments,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      }
    }, 'Appointments fetched successfully');

  } catch (error) {
    next(error);
  }
};