const express = require('express');
const Notification = require('../models/Notification');
const { 
  getUserNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
  archiveNotification,
  deleteNotification,
  getNotificationStats,
  getNotificationSettings,
  updateNotificationSettings,
  handleDeliveryWebhook,
  getAdminNotificationStats
} = require('../controllers/notificationController');

const { authMiddleware, requireEmailVerification, requireRole } = require('../middleware/auth');
const { rateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Применяем аутентификацию ко всем роутам
router.use(authMiddleware);
router.use(requireEmailVerification);

// Получение уведомлений пользователя
router.get('/', getUserNotifications);

// Получение непрочитанных уведомлений
router.get('/unread', getUnreadNotifications);

// Отметить уведомление как прочитанное
router.patch('/:notificationId/read', markAsRead);

// Отметить все уведомления как прочитанные
router.patch('/mark-all-read', markAllAsRead);

// Архивировать уведомление
router.patch('/:notificationId/archive', archiveNotification);

// Удалить уведомление
router.delete('/:notificationId', deleteNotification);

// Статистика уведомлений
router.get('/stats', getNotificationStats);

// Настройки уведомлений
router.get('/settings', getNotificationSettings);
router.put('/settings', updateNotificationSettings);

// Webhook для обработки статусов доставки (не требует аутентификации)
router.post('/webhook/delivery', express.raw({ type: 'application/json' }), handleDeliveryWebhook);

// Административные роуты (только для админов)
router.use(requireRole('admin'));

// Админ статистика уведомлений
router.get('/admin/stats', getAdminNotificationStats);

// Получение всех уведомлений (админ)
router.get('/admin/all', async (req, res) => {
  const { page = 1, limit = 20, userId, status, category, priority } = req.query;
  
  const filter = {};
  if (userId) filter.userId = userId;
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;

  const notifications = await Notification.find(filter)
    .populate('userId', 'firstName lastName email')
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
      notifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// Создание уведомления (админ)
router.post('/admin/create', async (req, res) => {
  const { userId, type, title, message, data, priority, category } = req.body;

  if (!userId || !type || !title || !message) {
    return res.status(400).json({
      success: false,
      message: 'Необходимы userId, type, title и message'
    });
  }

  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    data: data || {},
    priority: priority || 'medium',
    category: category || 'system',
    metadata: {
      source: 'admin',
      trigger: 'manual'
    }
  });

  // Отправляем real-time уведомление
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

  res.status(201).json({
    success: true,
    data: {
      notification
    }
  });
});

// Массовая отправка уведомлений (админ)
router.post('/admin/bulk-send', async (req, res) => {
  const { userIds, type, title, message, data, priority, category } = req.body;

  if (!userIds || !Array.isArray(userIds) || !type || !title || !message) {
    return res.status(400).json({
      success: false,
      message: 'Необходимы userIds (массив), type, title и message'
    });
  }

  const notifications = [];
  const io = require('../server').io;

  for (const userId of userIds) {
    try {
      const notification = await Notification.create({
        userId,
        type,
        title,
        message,
        data: data || {},
        priority: priority || 'medium',
        category: category || 'system',
        metadata: {
          source: 'admin',
          trigger: 'bulk'
        }
      });

      notifications.push(notification);

      // Отправляем real-time уведомление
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
      console.error(`Ошибка создания уведомления для пользователя ${userId}:`, error);
    }
  }

  res.status(201).json({
    success: true,
    data: {
      created: notifications.length,
      total: userIds.length,
      notifications: notifications.map(n => ({
        id: n._id,
        userId: n.userId,
        title: n.title
      }))
    }
  });
});

// Удаление старых уведомлений (админ)
router.delete('/admin/cleanup', async (req, res) => {
  const { days = 90, status = 'read' } = req.query;

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));

  const result = await Notification.updateMany(
    {
      createdAt: { $lt: cutoffDate },
      status: status
    },
    {
      status: 'deleted',
      deletedAt: new Date()
    }
  );

  res.json({
    success: true,
    data: {
      updatedCount: result.modifiedCount,
      message: `Удалено ${result.modifiedCount} уведомлений старше ${days} дней`
    }
  });
});

module.exports = router; 