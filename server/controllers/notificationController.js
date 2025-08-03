const Notification = require('../models/Notification');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const config = require('../config/config');

// Получение уведомлений пользователя
const getUserNotifications = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 20, status, category, priority } = req.query;

  const filter = { userId };
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;

  const notifications = await Notification.find(filter)
    .populate('relatedBooking')
    .populate('relatedProperty')
    .populate('relatedPayment')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Notification.countDocuments(filter);

  res.json({
    success: true,
    data: {
      notifications: notifications.map(notification => ({
        id: notification._id,
        type: notification.type,
        category: notification.category,
        priority: notification.priority,
        title: notification.title,
        message: notification.message,
        status: notification.status,
        createdAt: notification.createdAt,
        readAt: notification.readAt,
        data: notification.data,
        relatedBooking: notification.relatedBooking,
        relatedProperty: notification.relatedProperty,
        relatedPayment: notification.relatedPayment,
        isRead: notification.isRead,
        isUrgent: notification.isUrgent
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// Получение непрочитанных уведомлений
const getUnreadNotifications = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { limit = 10 } = req.query;

  const notifications = await Notification.findUnreadByUser(userId, limit);

  res.json({
    success: true,
    data: {
      notifications: notifications.map(notification => ({
        id: notification._id,
        type: notification.type,
        category: notification.category,
        priority: notification.priority,
        title: notification.title,
        message: notification.message,
        createdAt: notification.createdAt,
        data: notification.data,
        relatedBooking: notification.relatedBooking,
        relatedProperty: notification.relatedProperty,
        isUrgent: notification.isUrgent
      })),
      count: notifications.length
    }
  });
});

// Отметить уведомление как прочитанное
const markAsRead = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const userId = req.user._id;

  const notification = await Notification.findOne({ _id: notificationId, userId });
  if (!notification) {
    throw new AppError('Уведомление не найдено', 404, 'NOTIFICATION_NOT_FOUND');
  }

  await notification.markAsRead();

  res.json({
    success: true,
    data: {
      notification: {
        id: notification._id,
        status: notification.status,
        readAt: notification.readAt
      }
    }
  });
});

// Отметить все уведомления как прочитанные
const markAllAsRead = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const result = await Notification.updateMany(
    { userId, status: 'unread' },
    { 
      status: 'read',
      readAt: new Date(),
      'deliveryChannels.inApp.readAt': new Date()
    }
  );

  res.json({
    success: true,
    data: {
      updatedCount: result.modifiedCount,
      message: `Отмечено как прочитанные: ${result.modifiedCount} уведомлений`
    }
  });
});

// Архивировать уведомление
const archiveNotification = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const userId = req.user._id;

  const notification = await Notification.findOne({ _id: notificationId, userId });
  if (!notification) {
    throw new AppError('Уведомление не найдено', 404, 'NOTIFICATION_NOT_FOUND');
  }

  await notification.markAsArchived();

  res.json({
    success: true,
    data: {
      notification: {
        id: notification._id,
        status: notification.status,
        archivedAt: notification.archivedAt
      }
    }
  });
});

// Удалить уведомление
const deleteNotification = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const userId = req.user._id;

  const notification = await Notification.findOne({ _id: notificationId, userId });
  if (!notification) {
    throw new AppError('Уведомление не найдено', 404, 'NOTIFICATION_NOT_FOUND');
  }

  await notification.markAsDeleted();

  res.json({
    success: true,
    data: {
      message: 'Уведомление удалено'
    }
  });
});

// Получение статистики уведомлений
const getNotificationStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { timeframe = '30days' } = req.query;

  const stats = await Notification.getNotificationStats(userId, timeframe);

  res.json({
    success: true,
    data: {
      stats,
      timeframe
    }
  });
});

// Настройки уведомлений пользователя
const getNotificationSettings = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const user = await User.findById(userId).select('notificationSettings');
  
  res.json({
    success: true,
    data: {
      settings: user.notificationSettings || {
        email: true,
        sms: false,
        push: true,
        inApp: true,
        categories: {
          booking: true,
          payment: true,
          communication: true,
          system: true,
          marketing: false,
          security: true,
          ai: true
        }
      }
    }
  });
});

// Обновление настроек уведомлений
const updateNotificationSettings = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { settings } = req.body;

  const user = await User.findByIdAndUpdate(
    userId,
    { notificationSettings: settings },
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    data: {
      settings: user.notificationSettings,
      message: 'Настройки уведомлений обновлены'
    }
  });
});

// Создание уведомления (для внутреннего использования)
const createNotification = asyncHandler(async (userId, type, title, message, data = {}) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Пользователь не найден', 404, 'USER_NOT_FOUND');
  }

  // Проверяем настройки пользователя
  const settings = user.notificationSettings || {};
  const category = getCategoryFromType(type);
  
  if (settings.categories && settings.categories[category] === false) {
    return null; // Пользователь отключил уведомления этой категории
  }

  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    data,
    deliverySettings: {
      immediate: true
    }
  });

  // Отправляем real-time уведомление
  await sendRealTimeNotification(userId, notification);

  // Отправляем через другие каналы
  await sendNotificationChannels(notification, settings);

  return notification;
});

// Отправка real-time уведомления через WebSocket
const sendRealTimeNotification = async (userId, notification) => {
  try {
    const io = require('../server').io;
    if (io) {
      io.to(`user-${userId}`).emit('new-notification', {
        id: notification._id,
        type: notification.type,
        category: notification.category,
        priority: notification.priority,
        title: notification.title,
        message: notification.message,
        createdAt: notification.createdAt,
        data: notification.data
      });
    }
  } catch (error) {
    console.error('Ошибка отправки real-time уведомления:', error);
  }
};

// Отправка уведомлений через различные каналы
const sendNotificationChannels = async (notification, settings) => {
  const channels = [];

  // Email уведомления
  if (settings.email) {
    channels.push(sendEmailNotification(notification));
  }

  // SMS уведомления
  if (settings.sms) {
    channels.push(sendSMSNotification(notification));
  }

  // Push уведомления
  if (settings.push) {
    channels.push(sendPushNotification(notification));
  }

  // Выполняем отправку параллельно
  await Promise.allSettled(channels);
};

// Отправка email уведомления
const sendEmailNotification = async (notification) => {
  try {
    // Здесь будет интеграция с email сервисом
    console.log(`Email уведомление отправлено: ${notification.title}`);
    
    await notification.updateDeliveryStatus('email', {
      sent: true,
      sentAt: new Date()
    });
  } catch (error) {
    console.error('Ошибка отправки email:', error);
    await notification.updateDeliveryStatus('email', {
      sent: false,
      error: error.message
    });
  }
};

// Отправка SMS уведомления
const sendSMSNotification = async (notification) => {
  try {
    // Здесь будет интеграция с SMS сервисом
    console.log(`SMS уведомление отправлено: ${notification.title}`);
    
    await notification.updateDeliveryStatus('sms', {
      sent: true,
      sentAt: new Date()
    });
  } catch (error) {
    console.error('Ошибка отправки SMS:', error);
    await notification.updateDeliveryStatus('sms', {
      sent: false,
      error: error.message
    });
  }
};

// Отправка push уведомления
const sendPushNotification = async (notification) => {
  try {
    // Здесь будет интеграция с push сервисом
    console.log(`Push уведомление отправлено: ${notification.title}`);
    
    await notification.updateDeliveryStatus('push', {
      sent: true,
      sentAt: new Date()
    });
  } catch (error) {
    console.error('Ошибка отправки push:', error);
    await notification.updateDeliveryStatus('push', {
      sent: false,
      error: error.message
    });
  }
};

// Вспомогательная функция для определения категории
const getCategoryFromType = (type) => {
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
  
  return categoryMap[type] || 'system';
};

// Webhook для обработки статусов доставки
const handleDeliveryWebhook = asyncHandler(async (req, res) => {
  const { notificationId, channel, status, data } = req.body;

  const notification = await Notification.findById(notificationId);
  if (!notification) {
    throw new AppError('Уведомление не найдено', 404, 'NOTIFICATION_NOT_FOUND');
  }

  await notification.updateDeliveryStatus(channel, status, data);

  res.json({
    success: true,
    data: {
      message: 'Статус доставки обновлен'
    }
  });
});

// Административные функции
const getAdminNotificationStats = asyncHandler(async (req, res) => {
  const { timeframe = '30days' } = req.query;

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

  const stats = await Notification.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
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
        },
        byPriority: {
          $push: {
            priority: '$priority'
          }
        }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      stats: stats[0] || {
        total: 0,
        unread: 0,
        read: 0,
        urgent: 0,
        byCategory: [],
        byPriority: []
      },
      timeframe
    }
  });
});

module.exports = {
  getUserNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
  archiveNotification,
  deleteNotification,
  getNotificationStats,
  getNotificationSettings,
  updateNotificationSettings,
  createNotification,
  handleDeliveryWebhook,
  getAdminNotificationStats
}; 