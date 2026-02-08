module.exports = {
  USER_ROLES: {
    BUYER: 'buyer',
    SELLER: 'seller',
    ADMIN: 'admin'
  },
  
  PROPERTY_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected'
  },
  
  APPOINTMENT_STATUS: {
    SCHEDULED: 'scheduled',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    RESCHEDULED: 'rescheduled'
  },
  
  APPOINTMENT_TYPES: {
    VIDEO_CALL: 'video_call',
    SITE_VISIT: 'site_visit'
  },
  
  SELLER_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    BLOCKED: 'blocked'
  },
  
  NOTIFICATION_TYPES: {
    APPOINTMENT_SCHEDULED: 'appointment_scheduled',
    APPOINTMENT_UPDATED: 'appointment_updated',
    APPOINTMENT_CANCELLED: 'appointment_cancelled',
    PROPERTY_APPROVED: 'property_approved',
    PROPERTY_REJECTED: 'property_rejected',
    PAYMENT_RECEIVED: 'payment_received',
    ACCOUNT_APPROVED: 'account_approved',    
    ACCOUNT_BLOCKED: 'account_blocked'       
  }
};