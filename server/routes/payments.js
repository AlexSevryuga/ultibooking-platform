const express = require('express');
const Payment = require('../models/Payment');
const { 
  createPayment,
  getPayment,
  getUserPayments,
  confirmCryptoPayment,
  processRefund,
  getPaymentStats,
  handlePaymentWebhook
} = require('../controllers/paymentController');

const { authMiddleware, requireEmailVerification, requireRole } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Применяем аутентификацию ко всем роутам
router.use(authMiddleware);
router.use(requireEmailVerification);

// Создание платежа
router.post('/', apiLimiter, createPayment);

// Получение информации о платеже
router.get('/:paymentId', getPayment);

// Получение истории платежей пользователя
router.get('/user/history', getUserPayments);

// Статистика платежей
router.get('/user/stats', getPaymentStats);

// Подтверждение криптовалютного платежа
router.post('/:paymentId/confirm-crypto', confirmCryptoPayment);

// Возврат средств
router.post('/:paymentId/refund', processRefund);

// Webhook для обработки уведомлений от платежных систем
// Этот роут не требует аутентификации, так как webhook'и приходят от внешних систем
router.post('/webhook/:provider', express.raw({ type: 'application/json' }), handlePaymentWebhook);

// Административные роуты (только для админов)
router.use(requireRole('admin'));

// Получение всех платежей (админ)
router.get('/admin/all', async (req, res) => {
  const { page = 1, limit = 20, status, paymentMethod, dateFrom, dateTo } = req.query;
  
  const filter = {};
  if (status) filter.status = status;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
    if (dateTo) filter.createdAt.$lte = new Date(dateTo);
  }

  const payments = await Payment.find(filter)
    .populate('userId', 'firstName lastName email')
    .populate('bookingId')
    .populate('propertyId', 'title location')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Payment.countDocuments(filter);

  res.json({
    success: true,
    data: {
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// Статистика платежей (админ)
router.get('/admin/stats', async (req, res) => {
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

  const stats = await Payment.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: null,
        totalPayments: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        totalFees: { $sum: { $add: ['$fees.platform', '$fees.processing', '$fees.crypto'] } },
        completedPayments: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        failedPayments: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        cryptoPayments: { $sum: { $cond: [{ $regexMatch: { input: '$paymentMethod', regex: /^crypto_/ } }, 1, 0] } },
        averageAmount: { $avg: '$amount' }
      }
    }
  ]);

  // Статистика по методам оплаты
  const paymentMethodsStats = await Payment.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: '$paymentMethod',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    },
    { $sort: { count: -1 } }
  ]);

  // Статистика по статусам
  const statusStats = await Payment.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    },
    { $sort: { count: -1 } }
  ]);

  res.json({
    success: true,
    data: {
      general: stats[0] || {
        totalPayments: 0,
        totalAmount: 0,
        totalFees: 0,
        completedPayments: 0,
        failedPayments: 0,
        cryptoPayments: 0,
        averageAmount: 0
      },
      paymentMethods: paymentMethodsStats,
      statuses: statusStats,
      timeframe
    }
  });
});

// Обновление статуса платежа (админ)
router.patch('/admin/:paymentId/status', async (req, res) => {
  const { paymentId } = req.params;
  const { status, reason } = req.body;

  const payment = await Payment.findById(paymentId);
  if (!payment) {
    return res.status(404).json({
      success: false,
      message: 'Платеж не найден'
    });
  }

  await payment.updateStatus(status, reason);

  res.json({
    success: true,
    data: {
      payment: {
        id: payment._id,
        status: payment.status,
        updatedAt: payment.updatedAt
      }
    }
  });
});

module.exports = router; 