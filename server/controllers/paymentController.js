const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Property = require('../models/Property');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const config = require('../config/config');

// Инициализация платежных провайдеров
const stripe = require('stripe')(config.payments.stripe.secretKey);
const crypto = require('crypto');

// Создание платежа
const createPayment = asyncHandler(async (req, res) => {
  const { bookingId, paymentMethod, amount, currency = 'RUB' } = req.body;
  const userId = req.user._id;

  // Проверяем существование бронирования
  const booking = await Booking.findById(bookingId).populate('propertyId');
  if (!booking) {
    throw new AppError('Бронирование не найдено', 404, 'BOOKING_NOT_FOUND');
  }

  // Проверяем права доступа
  if (booking.userId.toString() !== userId.toString()) {
    throw new AppError('Нет доступа к этому бронированию', 403, 'ACCESS_DENIED');
  }

  // Проверяем статус бронирования
  if (booking.status !== 'confirmed') {
    throw new AppError('Бронирование должно быть подтверждено', 400, 'INVALID_BOOKING_STATUS');
  }

  // Проверяем, не оплачено ли уже
  const existingPayment = await Payment.findOne({ bookingId, status: { $in: ['completed', 'processing'] } });
  if (existingPayment) {
    throw new AppError('Бронирование уже оплачено', 400, 'ALREADY_PAID');
  }

  // Создаем платеж
  const payment = new Payment({
    bookingId,
    userId,
    propertyId: booking.propertyId._id,
    amount,
    currency,
    paymentMethod,
    description: `Оплата бронирования ${bookingId}`,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Рассчитываем сумму в USD для аналитики
  const exchangeRates = await getExchangeRates();
  payment.exchangeRate = exchangeRates[currency] || 1;
  payment.amountInUSD = amount / payment.exchangeRate;

  // Обрабатываем разные методы оплаты
  if (paymentMethod.startsWith('crypto_')) {
    await processCryptoPayment(payment, req);
  } else {
    await processTraditionalPayment(payment, req);
  }

  await payment.save();

  // Добавляем уведомление
  await payment.addNotification('email', 'sent');

  res.status(201).json({
    success: true,
    data: {
      payment: {
        id: payment._id,
        amount: payment.amount,
        currency: payment.currency,
        totalAmount: payment.totalAmount,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        fees: payment.fees,
        cryptoDetails: payment.isCrypto ? payment.cryptoDetails : undefined,
        paymentUrl: payment.externalPaymentId ? await generatePaymentUrl(payment) : undefined
      }
    }
  });
});

// Получение информации о платеже
const getPayment = asyncHandler(async (req, res) => {
  const { paymentId } = req.params;
  const userId = req.user._id;

  const payment = await Payment.findById(paymentId)
    .populate('bookingId')
    .populate('propertyId', 'title location');

  if (!payment) {
    throw new AppError('Платеж не найден', 404, 'PAYMENT_NOT_FOUND');
  }

  // Проверяем права доступа
  if (payment.userId.toString() !== userId.toString() && !req.user.roles.includes('admin')) {
    throw new AppError('Нет доступа к этому платежу', 403, 'ACCESS_DENIED');
  }

  res.json({
    success: true,
    data: {
      payment: {
        id: payment._id,
        amount: payment.amount,
        currency: payment.currency,
        totalAmount: payment.totalAmount,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        fees: payment.fees,
        createdAt: payment.createdAt,
        completedAt: payment.completedAt,
        cryptoDetails: payment.isCrypto ? payment.cryptoDetails : undefined,
        refunds: payment.refunds,
        booking: payment.bookingId,
        property: payment.propertyId
      }
    }
  });
});

// Получение истории платежей пользователя
const getUserPayments = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 10, status, paymentMethod } = req.query;

  const filter = { userId };
  if (status) filter.status = status;
  if (paymentMethod) filter.paymentMethod = paymentMethod;

  const payments = await Payment.find(filter)
    .populate('bookingId')
    .populate('propertyId', 'title location')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Payment.countDocuments(filter);

  res.json({
    success: true,
    data: {
      payments: payments.map(payment => ({
        id: payment._id,
        amount: payment.amount,
        currency: payment.currency,
        totalAmount: payment.totalAmount,
        status: payment.status,
        paymentMethod: payment.paymentMethod,
        createdAt: payment.createdAt,
        booking: payment.bookingId,
        property: payment.propertyId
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

// Обработка криптовалютного платежа
const processCryptoPayment = async (payment, req) => {
  const cryptoType = payment.paymentMethod.replace('crypto_', '');
  
  // Генерируем адрес кошелька для получения платежа
  const walletAddress = await generateWalletAddress(cryptoType);
  payment.cryptoDetails.walletAddress = walletAddress;
  payment.cryptoDetails.blockchain = getBlockchainForCrypto(cryptoType);
  
  // Устанавливаем статус ожидания
  payment.status = 'pending';
  
  // Создаем webhook для отслеживания транзакций
  await setupCryptoWebhook(payment);
};

// Обработка традиционного платежа
const processTraditionalPayment = async (payment, req) => {
  switch (payment.paymentMethod) {
    case 'credit_card':
    case 'debit_card':
      await processStripePayment(payment, req);
      break;
    case 'paypal':
      await processPayPalPayment(payment, req);
      break;
    case 'bank_transfer':
      await processBankTransfer(payment, req);
      break;
    default:
      throw new AppError('Неподдерживаемый метод оплаты', 400, 'UNSUPPORTED_PAYMENT_METHOD');
  }
};

// Обработка Stripe платежа
const processStripePayment = async (payment, req) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(payment.totalAmount * 100), // Stripe использует копейки
      currency: payment.currency.toLowerCase(),
      metadata: {
        bookingId: payment.bookingId.toString(),
        userId: payment.userId.toString(),
        propertyId: payment.propertyId.toString()
      }
    });

    payment.externalPaymentId = paymentIntent.id;
    payment.externalProvider = 'stripe';
    payment.status = 'processing';
  } catch (error) {
    throw new AppError(`Ошибка Stripe: ${error.message}`, 400, 'STRIPE_ERROR');
  }
};

// Обработка PayPal платежа
const processPayPalPayment = async (payment, req) => {
  // Здесь будет интеграция с PayPal API
  payment.status = 'pending';
  payment.externalProvider = 'paypal';
};

// Обработка банковского перевода
const processBankTransfer = async (payment, req) => {
  // Генерируем реквизиты для перевода
  payment.status = 'pending';
  payment.externalProvider = 'bank_transfer';
  payment.metadata.set('bankDetails', generateBankDetails());
};

// Подтверждение криптовалютного платежа
const confirmCryptoPayment = asyncHandler(async (req, res) => {
  const { paymentId, transactionHash } = req.body;

  const payment = await Payment.findById(paymentId);
  if (!payment) {
    throw new AppError('Платеж не найден', 404, 'PAYMENT_NOT_FOUND');
  }

  if (!payment.isCrypto) {
    throw new AppError('Это не криптовалютный платеж', 400, 'NOT_CRYPTO_PAYMENT');
  }

  // Проверяем транзакцию в блокчейне
  const transaction = await verifyCryptoTransaction(transactionHash, payment);
  
  if (transaction.valid) {
    payment.cryptoDetails.transactionHash = transactionHash;
    payment.cryptoDetails.confirmations = transaction.confirmations;
    
    if (transaction.confirmations >= payment.cryptoDetails.requiredConfirmations) {
      await payment.updateStatus('completed', 'Криптоплатеж подтвержден');
      
      // Обновляем статус бронирования
      await Booking.findByIdAndUpdate(payment.bookingId, { 
        status: 'paid',
        paymentId: payment._id
      });
    } else {
      payment.status = 'processing';
    }
    
    await payment.save();
  } else {
    throw new AppError('Недействительная транзакция', 400, 'INVALID_TRANSACTION');
  }

  res.json({
    success: true,
    data: {
      payment: {
        id: payment._id,
        status: payment.status,
        confirmations: payment.cryptoDetails.confirmations,
        requiredConfirmations: payment.cryptoDetails.requiredConfirmations
      }
    }
  });
});

// Возврат средств
const processRefund = asyncHandler(async (req, res) => {
  const { paymentId } = req.params;
  const { amount, reason } = req.body;
  const userId = req.user._id;

  const payment = await Payment.findById(paymentId);
  if (!payment) {
    throw new AppError('Платеж не найден', 404, 'PAYMENT_NOT_FOUND');
  }

  // Проверяем права доступа (только владелец или админ)
  if (payment.userId.toString() !== userId.toString() && !req.user.roles.includes('admin')) {
    throw new AppError('Нет доступа к этому платежу', 403, 'ACCESS_DENIED');
  }

  // Проверяем статус платежа
  if (payment.status !== 'completed') {
    throw new AppError('Можно вернуть только завершенные платежи', 400, 'INVALID_PAYMENT_STATUS');
  }

  // Проверяем сумму возврата
  if (amount > payment.amount) {
    throw new AppError('Сумма возврата не может превышать сумму платежа', 400, 'INVALID_REFUND_AMOUNT');
  }

  // Обрабатываем возврат в зависимости от метода оплаты
  if (payment.isCrypto) {
    await processCryptoRefund(payment, amount, reason);
  } else {
    await processTraditionalRefund(payment, amount, reason);
  }

  await payment.addRefund(amount, reason);
  await payment.save();

  res.json({
    success: true,
    data: {
      refund: {
        amount,
        reason,
        status: 'pending'
      }
    }
  });
});

// Получение статистики платежей
const getPaymentStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { timeframe = '30days' } = req.query;

  const stats = await Payment.getPaymentStats(userId, timeframe);

  res.json({
    success: true,
    data: {
      stats,
      timeframe
    }
  });
});

// Webhook для обработки уведомлений от платежных систем
const handlePaymentWebhook = asyncHandler(async (req, res) => {
  const { provider } = req.params;
  const signature = req.headers['stripe-signature'];

  let event;
  let payment;

  try {
    switch (provider) {
      case 'stripe':
        event = stripe.webhooks.constructEvent(req.body, signature, config.payments.stripe.webhookSecret);
        payment = await Payment.findOne({ externalPaymentId: event.data.object.id });
        break;
      
      case 'paypal':
        // Обработка PayPal webhook
        break;
      
      case 'crypto':
        // Обработка криптовалютного webhook
        const { transactionHash, confirmations } = req.body;
        payment = await Payment.findByCryptoTransaction(transactionHash);
        break;
      
      default:
        throw new AppError('Неизвестный провайдер', 400, 'UNKNOWN_PROVIDER');
    }

    if (!payment) {
      throw new AppError('Платеж не найден', 404, 'PAYMENT_NOT_FOUND');
    }

    // Обрабатываем событие
    await processPaymentEvent(event, payment, provider);

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Вспомогательные функции
const getExchangeRates = async () => {
  // В реальном приложении здесь будет API для получения курсов валют
  return {
    RUB: 1,
    USD: 0.011,
    EUR: 0.01,
    BTC: 0.0000004,
    ETH: 0.000006,
    USDT: 0.011,
    BNB: 0.00004,
    LTC: 0.0002,
    MATIC: 0.01
  };
};

const generateWalletAddress = async (cryptoType) => {
  // В реальном приложении здесь будет генерация адреса кошелька
  const addresses = {
    btc: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    eth: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    usdt: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    bnb: 'bnb1jxfh2g85q3v0tdq56fnevx6xcxtcnhtsmcu64m',
    ltc: 'ltc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    matic: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6'
  };
  
  return addresses[cryptoType] || addresses.eth;
};

const getBlockchainForCrypto = (cryptoType) => {
  const blockchains = {
    btc: 'bitcoin',
    eth: 'ethereum',
    usdt: 'ethereum',
    bnb: 'binance',
    ltc: 'litecoin',
    matic: 'polygon'
  };
  
  return blockchains[cryptoType] || 'ethereum';
};

const verifyCryptoTransaction = async (hash, payment) => {
  // В реальном приложении здесь будет проверка транзакции в блокчейне
  return {
    valid: true,
    confirmations: Math.floor(Math.random() * 10) + 1
  };
};

const generatePaymentUrl = async (payment) => {
  if (payment.externalProvider === 'stripe') {
    return `https://checkout.stripe.com/pay/${payment.externalPaymentId}`;
  }
  return null;
};

const generateBankDetails = () => {
  return {
    accountNumber: '40702810123456789012',
    bankName: 'Сбербанк России',
    bik: '044525225',
    correspondentAccount: '30101810400000000225',
    purpose: 'Оплата бронирования'
  };
};

const setupCryptoWebhook = async (payment) => {
  // Настройка webhook для отслеживания криптовалютных транзакций
  console.log(`Webhook настроен для платежа ${payment._id}`);
};

const processPaymentEvent = async (event, payment, provider) => {
  switch (provider) {
    case 'stripe':
      if (event.type === 'payment_intent.succeeded') {
        await payment.updateStatus('completed', 'Stripe платеж успешен');
        await Booking.findByIdAndUpdate(payment.bookingId, { 
          status: 'paid',
          paymentId: payment._id
        });
      } else if (event.type === 'payment_intent.payment_failed') {
        await payment.updateStatus('failed', 'Stripe платеж не удался');
      }
      break;
    
    case 'crypto':
      if (event.confirmations >= payment.cryptoDetails.requiredConfirmations) {
        await payment.updateStatus('completed', 'Криптоплатеж подтвержден');
        await Booking.findByIdAndUpdate(payment.bookingId, { 
          status: 'paid',
          paymentId: payment._id
        });
      }
      break;
  }
};

const processCryptoRefund = async (payment, amount, reason) => {
  // Обработка возврата криптовалюты
  console.log(`Крипто возврат: ${amount} ${payment.currency}`);
};

const processTraditionalRefund = async (payment, amount, reason) => {
  // Обработка возврата традиционных платежей
  if (payment.externalProvider === 'stripe') {
    await stripe.refunds.create({
      payment_intent: payment.externalPaymentId,
      amount: Math.round(amount * 100)
    });
  }
};

module.exports = {
  createPayment,
  getPayment,
  getUserPayments,
  confirmCryptoPayment,
  processRefund,
  getPaymentStats,
  handlePaymentWebhook
}; 