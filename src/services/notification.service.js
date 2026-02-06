const Notification = require('../models/Notification.model');
const { NOTIFICATION_TYPES } = require('../utils/constants');

class NotificationService {
  // Create notification
  async createNotification(userId, type, title, message, relatedEntity = null, deliveryMethod = {}) {
    try {
      const notification = await Notification.create({
        user: userId,
        type,
        title,
        message,
        relatedEntity,
        deliveryMethod: {
          email: deliveryMethod.email || false,
          sms: deliveryMethod.sms || false,
          whatsapp: deliveryMethod.whatsapp || false
        }
      });

      // Mock: Log instead of actually sending
      console.log('📧 Notification Created:', {
        to: userId,
        type,
        title,
        methods: deliveryMethod
      });

      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Appointment scheduled notification
  async notifyAppointmentScheduled(appointment, buyer, seller) {
    try {
      // Notify buyer
      await this.createNotification(
        buyer._id,
        NOTIFICATION_TYPES.APPOINTMENT_SCHEDULED,
        'Appointment Scheduled',
        `Your ${appointment.type.replace('_', ' ')} appointment has been scheduled for ${appointment.scheduledDate}`,
        {
          entityType: 'appointment',
          entityId: appointment._id
        },
        { email: true, sms: true }
      );

      // Notify seller
      await this.createNotification(
        seller._id,
        NOTIFICATION_TYPES.APPOINTMENT_SCHEDULED,
        'New Appointment Request',
        `New ${appointment.type.replace('_', ' ')} appointment request from ${buyer.name}`,
        {
          entityType: 'appointment',
          entityId: appointment._id
        },
        { email: true, whatsapp: true }
      );
    } catch (error) {
      console.error('Error in appointment notification:', error);
    }
  }

  // Appointment updated notification
  async notifyAppointmentUpdated(appointment, buyer, seller, updatedBy) {
    try {
      const recipientId = updatedBy === 'buyer' ? seller._id : buyer._id;
      const recipientName = updatedBy === 'buyer' ? seller.name : buyer.name;

      await this.createNotification(
        recipientId,
        NOTIFICATION_TYPES.APPOINTMENT_UPDATED,
        'Appointment Updated',
        `Appointment status has been updated to: ${appointment.status}`,
        {
          entityType: 'appointment',
          entityId: appointment._id
        },
        { email: true, sms: true }
      );
    } catch (error) {
      console.error('Error in appointment update notification:', error);
    }
  }

  // Property status notification
  async notifyPropertyStatus(property, seller, status, reason = null) {
    try {
      const title = status === 'approved' ? 'Property Approved' : 'Property Rejected';
      let message = status === 'approved' 
        ? `Your property "${property.title}" has been approved and is now live!`
        : `Your property "${property.title}" has been rejected.`;
      
      if (reason) {
        message += ` Reason: ${reason}`;
      }

      await this.createNotification(
        seller._id,
        status === 'approved' ? NOTIFICATION_TYPES.PROPERTY_APPROVED : NOTIFICATION_TYPES.PROPERTY_REJECTED,
        title,
        message,
        {
          entityType: 'property',
          entityId: property._id
        },
        { email: true, whatsapp: true }
      );
    } catch (error) {
      console.error('Error in property status notification:', error);
    }
  }

  // Payment notification
  async notifyPaymentReceived(seller, amount) {
    try {
      await this.createNotification(
        seller._id,
        NOTIFICATION_TYPES.PAYMENT_RECEIVED,
        'Payment Received',
        `Your payment of ₹${amount} has been received successfully. You can now create property listings.`,
        null,
        { email: true, sms: true, whatsapp: true }
      );
    } catch (error) {
      console.error('Error in payment notification:', error);
    }
  }

  // Get user notifications
  async getUserNotifications(userId, page = 1, limit = 20) {
    try {
      const skip = (page - 1) * limit;
      
      const notifications = await Notification.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Notification.countDocuments({ user: userId });

      return { notifications, total };
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  // Mark as read
  async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, user: userId },
        { isRead: true },
        { new: true }
      );
      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();