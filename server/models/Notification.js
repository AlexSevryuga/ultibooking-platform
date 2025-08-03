const mongoose = require('mongoose');
const config = require('../config/config');

const notificationSchema = new mongoose.Schema({
  // Основная информация
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Тип уведомления
  type: {
    type: String,
    required: true,
    enum: [
      'booking_confirmed',
      'booking_cancelled',
      'booking_reminder',
      'payment_success',
      'payment_failed',
      'payment_refund',
      'price_drop',
      'new_review',
      'host_message',
      'guest_message',
      'system_alert',
      'promotion',
      'security_alert',
      'ai_recommendation'
    ]
  },

  // Категория уведомления
  category: {
    type: String,
    required: true,
    enum: ['booking', 'payment', 'communication', 'system', 'marketing', 'security', 'ai'],
    default: 'system'
  },

  // Приоритет
  priority: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },

  // Заголовок и содержимое
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  
  message: {
    type: String,
    required: true,
    maxlength: 1000
  },

  // Дополнительные данные
  data: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },

  // Связанные объекты
  relatedBooking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  
  relatedProperty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property'
  },
  
  relatedPayment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },

  // Статус уведомления
  status: {
    type: String,
    required: true,
    enum: ['unread', 'read', 'archived', 'deleted'],
    default: 'unread'
  },

  // Каналы доставки
  deliveryChannels: {
    inApp: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      readAt: Date
    },
    email: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      deliveredAt: Date,
      openedAt: Date,
      error: String
    },
    sms: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      deliveredAt: Date,
      error: String
    },
    push: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      deliveredAt: Date,
      clickedAt: Date,
      error: String
    },
    webhook: {
      sent: { type: Boolean, default: false },
      sentAt: Date,
      responseStatus: Number,
      responseBody: String,
      error: String
    }
  },

  // Настройки доставки
  deliverySettings: {
    immediate: { type: Boolean, default: true },
    scheduledAt: Date,
    retryCount: { type: Number, default: 0 },
    maxRetries: { type: Number, default: 3 },
    retryDelay: { type: Number, default: 300000 } // 5 минут
  },

  // Временные метки
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  readAt: Date,
  archivedAt: Date,
  deletedAt: Date,

  // Метаданные
  metadata: {
    source: String, // 'system', 'user', 'ai', 'external'
    trigger: String, // событие, которое вызвало уведомление
    context: Map,
    tags: [String]
  },

  // Аналитика
  analytics: {
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    engagementRate: { type: Number, default: 0 }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Индексы для оптимизации запросов
notificationSchema.index({ userId: 1, status: 1, createdAt: -1 });
notificationSchema.index({ type: 1, category: 1 });
notificationSchema.index({ priority: 1, createdAt: -1 });
notificationSchema.index({ 'deliverySettings.scheduledAt': 1 });

// Виртуальные поля
notificationSchema.virtual('isRead').get(function() {
  return this.status === 'read';
});

notificationSchema.virtual('isUrgent').get(function() {
  return this.priority === 'urgent';
});

notificationSchema.virtual('deliveryStatus').get(function() {
  const channels = this.deliveryChannels;
  const sent = Object.values(channels).filter(ch => ch.sent).length;
  const total = Object.keys(channels).length;
  return { sent, total, percentage: (sent / total) * 100 };
});

// Методы экземпляра
notificationSchema.methods.markAsRead = function() {
  this.status = 'read';
  this.readAt = new Date();
  this.deliveryChannels.inApp.readAt = new Date();
  return this.save();
};

notificationSchema.methods.markAsArchived = function() {
  this.status = 'archived';
  this.archivedAt = new Date();
  return this.save();
};

notificationSchema.methods.markAsDeleted = function() {
  this.status = 'deleted';
  this.deletedAt = new Date();
  return this.save();
};

notificationSchema.methods.updateDeliveryStatus = function(channel, status, data = {}) {
  if (this.deliveryChannels[channel]) {
    this.deliveryChannels[channel] = {
      ...this.deliveryChannels[channel],
      ...status,
      ...data
    };
  }
  return this.save();
};

notificationSchema.methods.incrementAnalytics = function(type) {
  if (this.analytics[type] !== undefined) {
    this.analytics[type]++;
    
    // Пересчитываем engagement rate
    if (this.analytics.impressions > 0) {
      this.analytics.engagementRate = (this.analytics.clicks / this.analytics.impressions) * 100;
    }
  }
  return this.save();
};

// Статические методы
notificationSchema.statics.findUnreadByUser = function(userId, limit = 50) {
  return this.find({
    userId,
    status: 'unread'
  })
  .sort({ createdAt: -1 })
  .limit(limit)
  .populate('relatedBooking')
  .populate('relatedProperty');
};

notificationSchema.statics.findScheduledNotifications = function() {
  return this.find({
    'deliverySettings.scheduledAt': { $lte: new Date() },
    'deliverySettings.immediate': false,
    status: { $nin: ['deleted'] }
  });
};

notificationSchema.statics.getNotificationStats = async function(userId, timeframe = '30days') {
  const startDate = new Date();
  switch (timeframe) {
    case '7days':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case '30days':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case '90days':
      startDate.setDate(startDate.getDate() - 90);
      break;
    case '1year':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
  }
  
  const stats = await this.aggregate([
    {
      $match: {
        userId: mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        unread: { $sum: { $cond: [{ $eq: ['$status', 'unread'] }, 1, 0] } },
        read: { $sum: { $cond: [{ $eq: ['$status', 'read'] }, 1, 0] } },
        urgent: { $sum: { $cond: [{ $eq: ['$priority', 'urgent'] }, 1, 0] } },
        byCategory: {
          $push: {
            category: '$category',
            type: '$type'
          }
        }
      }
    }
  ]);
  
  return stats[0] || {
    total: 0,
    unread: 0,
    read: 0,
    urgent: 0,
    byCategory: []
  };
};

notificationSchema.statics.createSystemNotification = function(userId, type, title, message, data = {}) {
  return this.create({
    userId,
    type,
    category: 'system',
    priority: 'medium',
    title,
    message,
    data,
    metadata: {
      source: 'system',
      trigger: type
    }
  });
};

notificationSchema.statics.createBookingNotification = function(userId, bookingId, type, title, message, data = {}) {
  return this.create({
    userId,
    type,
    category: 'booking',
    priority: type.includes('confirmed') ? 'high' : 'medium',
    title,
    message,
    data,
    relatedBooking: bookingId,
    metadata: {
      source: 'system',
      trigger: type
    }
  });
};

notificationSchema.statics.createPaymentNotification = function(userId, paymentId, type, title, message, data = {}) {
  return this.create({
    userId,
    type,
    category: 'payment',
    priority: type.includes('failed') ? 'urgent' : 'high',
    title,
    message,
    data,
    relatedPayment: paymentId,
    metadata: {
      source: 'system',
      trigger: type
    }
  });
};

notificationSchema.statics.createAINotification = function(userId, type, title, message, data = {}) {
  return this.create({
    userId,
    type,
    category: 'ai',
    priority: 'medium',
    title,
    message,
    data,
    metadata: {
      source: 'ai',
      trigger: type
    }
  });
};

// Middleware
notificationSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Автоматически устанавливаем категорию на основе типа
  if (!this.category) {
    const categoryMap = {
      booking_confirmed: 'booking',
      booking_cancelled: 'booking',
      booking_reminder: 'booking',
      payment_success: 'payment',
      payment_failed: 'payment',
      payment_refund: 'payment',
      price_drop: 'marketing',
      new_review: 'communication',
      host_message: 'communication',
      guest_message: 'communication',
      system_alert: 'system',
      promotion: 'marketing',
      security_alert: 'security',
      ai_recommendation: 'ai'
    };
    
    this.category = categoryMap[this.type] || 'system';
  }
  
  // Автоматически устанавливаем приоритет для определенных типов
  if (!this.priority) {
    const priorityMap = {
      payment_failed: 'urgent',
      security_alert: 'urgent',
      booking_confirmed: 'high',
      payment_success: 'high',
      booking_reminder: 'medium',
      price_drop: 'medium',
      ai_recommendation: 'low',
      promotion: 'low'
    };
    
    this.priority = priorityMap[this.type] || 'medium';
  }
  
  next();
});

// Валидация
notificationSchema.pre('validate', function(next) {
  // Проверяем длину заголовка и сообщения
  if (this.title && this.title.length > 200) {
    this.invalidate('title', 'Заголовок не может быть длиннее 200 символов');
  }
  
  if (this.message && this.message.length > 1000) {
    this.invalidate('message', 'Сообщение не может быть длиннее 1000 символов');
  }
  
  next();
});

module.exports = mongoose.model('Notification', notificationSchema); 