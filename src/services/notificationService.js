// src/services/notificationService.js - Mock notification service

const Notification = require('../models/Notification');

class NotificationService {
  // Notification create karo (mock email/SMS/WhatsApp)
  async sendNotification({ user, type, message, property, appointment, deliveryMethod = 'email' }) {
    try {
      // Database me notification save karo
      const notification = await Notification.create({
        user,
        type,
        message,
        property,
        appointment,
        deliveryMethod
      });

      // Mock: Console me log kar do (real me email/SMS API call hoga)
      console.log('📧 Notification Sent:');
      console.log(`   To: ${user}`);
      console.log(`   Type: ${type}`);
      console.log(`   Message: ${message}`);
      console.log(`   Method: ${deliveryMethod}`);
      console.log('---');

      return notification;
    } catch (error) {
      console.error('Failed to send notification:', error.message);
    }
  }

  // User ki notifications fetch karo
  async getUserNotifications(userId) {
    try {
      const notifications = await Notification.find({ user: userId })
        .populate('property', 'title')
        .populate('appointment', 'appointmentType appointmentDate')
        .sort({ createdAt: -1 })
        .limit(50);

      return notifications;
    } catch (error) {
      console.error('Failed to fetch notifications:', error.message);
      return [];
    }
  }

  // Notification ko read mark karo
  async markAsRead(notificationId) {
    try {
      await Notification.findByIdAndUpdate(notificationId, { isRead: true });
    } catch (error) {
      console.error('Failed to mark notification as read:', error.message);
    }
  }
}

module.exports = new NotificationService();