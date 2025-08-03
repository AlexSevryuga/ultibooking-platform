const mongoose = require('mongoose');
const config = require('../config/config');

const paymentSchema = new mongoose.Schema({
  // Основная информация
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },

  // Сумма и валюта
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    required: true,
    enum: ['RUB', 'USD', 'EUR', 'BTC', 'ETH', 'USDT', 'BNB', 'LTC', 'MATIC'],
    default: 'RUB'
  },
  exchangeRate: {
    type: Number,
    default: 1.0
  },
  amountInUSD: {
    type: Number,
    required: true
  },

  // Метод оплаты
  paymentMethod: {
    type: String,
    required: true,
    enum: [
      'credit_card',
      'debit_card', 
      'paypal',
      'bank_transfer',
      'crypto_btc',
      'crypto_eth',
      'crypto_usdt',
      'crypto_bnb',
      'crypto_ltc',
      'crypto_matic'
    ]
  },

  // Криптовалютная информация
  cryptoDetails: {
    walletAddress: String,
    transactionHash: String,
    blockchain: {
      type: String,
      enum: ['bitcoin', 'ethereum', 'binance', 'polygon', 'litecoin']
    },
    confirmations: {
      type: Number,
      default: 0
    },
    requiredConfirmations: {
      type: Number,
      default: 3
    }
  },

  // Статус платежа
  status: {
    type: String,
    required: true,
    enum: [
      'pending',
      'processing',
      'completed',
      'failed',
      'cancelled',
      'refunded',
      'partially_refunded'
    ],
    default: 'pending'
  },

  // Внешние платежные системы
  externalPaymentId: String,
  externalProvider: {
    type: String,
    enum: ['stripe', 'paypal', 'coinbase', 'binance', 'metamask']
  },

  // Комиссии
  fees: {
    platform: {
      type: Number,
      default: 0
    },
    processing: {
      type: Number,
      default: 0
    },
    crypto: {
      type: Number,
      default: 0
    }
  },

  // Временные метки
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  processedAt: Date,
  completedAt: Date,
  failedAt: Date,

  // Дополнительная информация
  description: String,
  metadata: {
    type: Map,
    of: String
  },

  // Безопасность
  securityHash: String,
  ipAddress: String,
  userAgent: String,

  // Возвраты
  refunds: [{
    amount: Number,
    reason: String,
    processedAt: Date,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed']
    }
  }],

  // Уведомления
  notifications: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'push', 'webhook']
    },
    sentAt: Date,
    status: {
      type: String,
      enum: ['sent', 'delivered', 'failed']
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Индексы для оптимизации запросов
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ paymentMethod: 1, status: 1 });
paymentSchema.index({ 'cryptoDetails.transactionHash': 1 });
paymentSchema.index({ externalPaymentId: 1 });

// Виртуальные поля
paymentSchema.virtual('totalAmount').get(function() {
  return this.amount + this.fees.platform + this.fees.processing + this.fees.crypto;
});

paymentSchema.virtual('isCrypto').get(function() {
  return this.paymentMethod.startsWith('crypto_');
});

paymentSchema.virtual('isConfirmed').get(function() {
  if (!this.isCrypto) return this.status === 'completed';
  return this.cryptoDetails.confirmations >= this.cryptoDetails.requiredConfirmations;
});

// Методы экземпляра
paymentSchema.methods.calculateFees = function() {
  const baseAmount = this.amount;
  
  // Платформенная комиссия (3%)
  this.fees.platform = Math.round(baseAmount * 0.03 * 100) / 100;
  
  // Комиссия за обработку
  if (this.isCrypto) {
    this.fees.processing = 0; // Криптовалюты не имеют комиссии за обработку
    this.fees.crypto = Math.round(baseAmount * 0.01 * 100) / 100; // 1% за крипто
  } else {
    this.fees.processing = Math.round(baseAmount * 0.029 * 100) / 100; // 2.9% для карт
    this.fees.crypto = 0;
  }
  
  return this.fees;
};

paymentSchema.methods.updateStatus = function(newStatus, reason = '') {
  this.status = newStatus;
  this.updatedAt = new Date();
  
  switch (newStatus) {
    case 'completed':
      this.completedAt = new Date();
      break;
    case 'failed':
      this.failedAt = new Date();
      break;
    case 'processing':
      this.processedAt = new Date();
      break;
  }
  
  // Добавляем в метаданные
  if (reason) {
    this.metadata.set('statusChangeReason', reason);
  }
  
  return this.save();
};

paymentSchema.methods.addRefund = function(amount, reason) {
  this.refunds.push({
    amount: amount,
    reason: reason,
    processedAt: new Date(),
    status: 'pending'
  });
  
  // Обновляем статус если полный возврат
  if (amount >= this.amount) {
    this.status = 'refunded';
  } else {
    this.status = 'partially_refunded';
  }
  
  return this.save();
};

paymentSchema.methods.addNotification = function(type, status = 'sent') {
  this.notifications.push({
    type: type,
    sentAt: new Date(),
    status: status
  });
  
  return this.save();
};

// Статические методы
paymentSchema.statics.findByCryptoTransaction = function(hash) {
  return this.findOne({ 'cryptoDetails.transactionHash': hash });
};

paymentSchema.statics.findPendingCryptoPayments = function() {
  return this.find({
    paymentMethod: { $regex: /^crypto_/ },
    status: { $in: ['pending', 'processing'] }
  });
};

paymentSchema.statics.getPaymentStats = async function(userId, timeframe = '30days') {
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
  
  const matchStage = {
    userId: mongoose.Types.ObjectId(userId),
    createdAt: { $gte: startDate }
  };
  
  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalPayments: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        totalFees: { $sum: { $add: ['$fees.platform', '$fees.processing', '$fees.crypto'] } },
        completedPayments: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        failedPayments: {
          $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
        },
        cryptoPayments: {
          $sum: { $cond: [{ $regexMatch: { input: '$paymentMethod', regex: /^crypto_/ } }, 1, 0] }
        }
      }
    }
  ]);
  
  return stats[0] || {
    totalPayments: 0,
    totalAmount: 0,
    totalFees: 0,
    completedPayments: 0,
    failedPayments: 0,
    cryptoPayments: 0
  };
};

// Middleware
paymentSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Генерируем хеш безопасности
  if (!this.securityHash) {
    const crypto = require('crypto');
    this.securityHash = crypto
      .createHash('sha256')
      .update(`${this.bookingId}${this.amount}${this.currency}${Date.now()}`)
      .digest('hex');
  }
  
  // Рассчитываем комиссии при создании
  if (this.isNew) {
    this.calculateFees();
  }
  
  next();
});

// Валидация
paymentSchema.pre('validate', function(next) {
  // Проверяем минимальную сумму
  if (this.amount < 100) {
    this.invalidate('amount', 'Минимальная сумма платежа 100 RUB');
  }
  
  // Проверяем криптовалютные детали
  if (this.isCrypto && !this.cryptoDetails.walletAddress) {
    this.invalidate('cryptoDetails.walletAddress', 'Адрес кошелька обязателен для криптоплатежей');
  }
  
  next();
});

module.exports = mongoose.model('Payment', paymentSchema); 