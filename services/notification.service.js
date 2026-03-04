const Notification = require("../src/models/Notification.model");

// Create notification
const createNotification = async (
  userId,
  type,
  title,
  message,
  metadata = {},
) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      metadata,
    });
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error.message);
    throw error;
  }
};

// Create multiple notifications
const createBulkNotifications = async (notificationsData) => {
  try {
    const notifications = await Notification.insertMany(notificationsData);
    return notifications;
  } catch (error) {
    console.error("Error creating bulk notifications:", error.message);
    throw error;
  }
};

// Get user notifications
const getUserNotifications = async (userId, limit = 20) => {
  try {
    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit);
    return notifications;
  } catch (error) {
    console.error("Error fetching notifications:", error.message);
    throw error;
  }
};

// Mark notification as read
const markAsRead = async (notificationId) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { isRead: true },
      { new: true },
    );
    return notification;
  } catch (error) {
    console.error("Error marking notification as read:", error.message);
    throw error;
  }
};

// Mark all user notifications as read
const markAllAsRead = async (userId) => {
  try {
    await Notification.updateMany(
      { user: userId, isRead: false },
      { isRead: true },
    );
    return { success: true };
  } catch (error) {
    console.error("Error marking all as read:", error.message);
    throw error;
  }
};

// Delete notification
const deleteNotification = async (notificationId) => {
  try {
    await Notification.findByIdAndDelete(notificationId);
    return { success: true };
  } catch (error) {
    console.error("Error deleting notification:", error.message);
    throw error;
  }
};
const notifyPropertyStatus = async (property, status) => {
  try {
    const notification = await createNotification(
      property.seller,
      'property',
      status === 'approved' ? 'Property Approved!' : 'Property Rejected',
      status === 'approved' 
        ? `Your property "${property.title}" has been approved and is now live.`
        : `Your property "${property.title}" has been rejected.`,
      { propertyId: property._id, status }
    );
    return notification;
  } catch (error) {
    console.error('Error notifying property status:', error.message);
    throw error;
  }
};


module.exports = {
  createNotification,
  createBulkNotifications,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  notifyPropertyStatus,
};
