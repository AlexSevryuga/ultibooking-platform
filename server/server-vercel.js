const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
const http = require('http');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_51O1234567890abcdefghijklmnopqrstuvwxyz');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "https://ultibooking-platform.vercel.app",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://api.stripe.com"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Слишком много запросов с этого IP, попробуйте позже.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// CORS configuration
app.use(cors({
  origin: [
    'https://ultibooking-platform.vercel.app',
    'http://localhost:3000',
    'https://ultibooking.vercel.app'
  ],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined'));
} else {
  app.use(morgan('dev'));
}

// In-memory data storage (в продакшене заменим на MongoDB)
const users = [
  {
    id: '1',
    email: 'test@example.com',
    firstName: 'Тест',
    lastName: 'Пользователь',
    role: 'user',
    isActive: true,
    emailVerified: true,
    createdAt: new Date()
  }
];

const properties = [
  {
    id: '1',
    title: 'Люкс отель в центре Москвы',
    description: 'Современный отель с видом на Кремль',
    location: 'Москва, центр',
    price: 5000,
    currency: 'RUB',
    type: 'hotel',
    rating: 4.8,
    images: ['https://via.placeholder.com/400x300'],
    amenities: ['WiFi', 'Бассейн', 'Спа'],
    ownerId: '1'
  },
  {
    id: '2',
    title: 'Уютная квартира в Санкт-Петербурге',
    description: 'Квартира в историческом центре',
    location: 'Санкт-Петербург, центр',
    price: 3000,
    currency: 'RUB',
    type: 'apartment',
    rating: 4.6,
    images: ['https://via.placeholder.com/400x300'],
    amenities: ['WiFi', 'Кухня', 'Балкон'],
    ownerId: '1'
  }
];

const bookings = [
  {
    id: '1',
    userId: '1',
    propertyId: '1',
    checkIn: '2024-01-15',
    checkOut: '2024-01-17',
    guests: 2,
    totalPrice: 10000,
    status: 'confirmed',
    createdAt: new Date()
  }
];

const payments = [
  {
    id: '1',
    bookingId: '1',
    amount: 10000,
    currency: 'RUB',
    method: 'stripe',
    status: 'completed',
    stripePaymentIntentId: 'pi_test_123',
    createdAt: new Date()
  }
];

const notifications = [
  {
    id: '1',
    userId: '1',
    title: 'Добро пожаловать!',
    message: 'Спасибо за регистрацию в UltiBooking',
    type: 'welcome',
    isRead: false,
    createdAt: new Date()
  }
];

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'UltiBooking API (Production)',
    version: '2.0.0',
    environment: process.env.NODE_ENV || 'development',
    features: ['stripe', 'crypto', 'ai', 'notifications']
  });
});

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const { email, password, firstName, lastName } = req.body;
  
  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({
      success: false,
      message: 'Все поля обязательны для заполнения'
    });
  }

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'Пользователь с таким email уже существует'
    });
  }

  const newUser = {
    id: (users.length + 1).toString(),
    email,
    firstName,
    lastName,
    role: 'user',
    isActive: true,
    emailVerified: true,
    createdAt: new Date()
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    message: 'Пользователь успешно зарегистрирован',
    data: {
      user: {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role
      },
      token: 'mock-jwt-token-' + newUser.id
    }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email и пароль обязательны'
    });
  }

  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Неверный email или пароль'
    });
  }

  res.json({
    success: true,
    message: 'Успешный вход',
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      },
      token: 'mock-jwt-token-' + user.id
    }
  });
});

// Properties routes
app.get('/api/properties', (req, res) => {
  const { page = 1, limit = 10, type, location, minPrice, maxPrice } = req.query;
  
  let filteredProperties = [...properties];

  if (type) {
    filteredProperties = filteredProperties.filter(p => p.type === type);
  }

  if (location) {
    filteredProperties = filteredProperties.filter(p => 
      p.location.toLowerCase().includes(location.toLowerCase())
    );
  }

  if (minPrice) {
    filteredProperties = filteredProperties.filter(p => p.price >= parseInt(minPrice));
  }

  if (maxPrice) {
    filteredProperties = filteredProperties.filter(p => p.price <= parseInt(maxPrice));
  }

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedProperties = filteredProperties.slice(startIndex, endIndex);

  res.json({
    success: true,
    data: {
      properties: paginatedProperties,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredProperties.length,
        pages: Math.ceil(filteredProperties.length / limit)
      }
    }
  });
});

app.get('/api/properties/:id', (req, res) => {
  const property = properties.find(p => p.id === req.params.id);
  
  if (!property) {
    return res.status(404).json({
      success: false,
      message: 'Объект не найден'
    });
  }

  res.json({
    success: true,
    data: property
  });
});

// Bookings routes
app.post('/api/bookings', (req, res) => {
  const { propertyId, checkIn, checkOut, guests } = req.body;
  
  if (!propertyId || !checkIn || !checkOut || !guests) {
    return res.status(400).json({
      success: false,
      message: 'Все поля обязательны'
    });
  }

  const property = properties.find(p => p.id === propertyId);
  if (!property) {
    return res.status(404).json({
      success: false,
      message: 'Объект не найден'
    });
  }

  const newBooking = {
    id: (bookings.length + 1).toString(),
    userId: '1',
    propertyId,
    checkIn,
    checkOut,
    guests: parseInt(guests),
    totalPrice: property.price * 2,
    status: 'pending',
    createdAt: new Date()
  };

  bookings.push(newBooking);

  res.status(201).json({
    success: true,
    message: 'Бронирование создано',
    data: newBooking
  });
});

app.get('/api/bookings/user', (req, res) => {
  const userBookings = bookings.filter(b => b.userId === '1');
  
  res.json({
    success: true,
    data: userBookings
  });
});

// Stripe Payment routes
app.post('/api/payments/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'rub', bookingId } = req.body;

    if (!amount || !bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Сумма и ID бронирования обязательны'
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe работает в копейках
      currency: currency,
      metadata: {
        bookingId: bookingId,
        userId: '1'
      }
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      }
    });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка создания платежа',
      error: error.message
    });
  }
});

app.post('/api/payments/confirm', async (req, res) => {
  try {
    const { paymentIntentId, bookingId } = req.body;

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      // Обновляем статус бронирования
      const booking = bookings.find(b => b.id === bookingId);
      if (booking) {
        booking.status = 'confirmed';
      }

      // Создаем запись о платеже
      const newPayment = {
        id: (payments.length + 1).toString(),
        bookingId,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        method: 'stripe',
        status: 'completed',
        stripePaymentIntentId: paymentIntentId,
        createdAt: new Date()
      };

      payments.push(newPayment);

      // Отправляем уведомление
      const notification = {
        id: (notifications.length + 1).toString(),
        userId: '1',
        title: 'Платеж успешно проведен!',
        message: `Ваш платеж на сумму ${newPayment.amount} ${newPayment.currency.toUpperCase()} подтвержден`,
        type: 'payment_success',
        isRead: false,
        createdAt: new Date()
      };

      notifications.push(notification);

      res.json({
        success: true,
        message: 'Платеж подтвержден',
        data: newPayment
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Платеж не подтвержден'
      });
    }
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка подтверждения платежа',
      error: error.message
    });
  }
});

// Crypto Payment routes
app.post('/api/payments/crypto/create', (req, res) => {
  const { amount, currency = 'BTC', bookingId } = req.body;

  if (!amount || !bookingId) {
    return res.status(400).json({
      success: false,
      message: 'Сумма и ID бронирования обязательны'
    });
  }

  // Имитация создания крипто-платежа
  const cryptoPayment = {
    id: `crypto_${Date.now()}`,
    bookingId,
    amount,
    currency,
    address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    status: 'pending',
    expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 минут
    createdAt: new Date()
  };

  res.json({
    success: true,
    message: 'Крипто-платеж создан',
    data: cryptoPayment
  });
});

app.post('/api/payments/crypto/check', (req, res) => {
  const { paymentId } = req.body;

  // Имитация проверки крипто-платежа
  const cryptoPayment = {
    id: paymentId,
    status: 'completed',
    confirmedAt: new Date()
  };

  res.json({
    success: true,
    message: 'Крипто-платеж подтвержден',
    data: cryptoPayment
  });
});

// AI Recommendations
app.get('/api/ai/recommendations', (req, res) => {
  const { userId } = req.query;

  // Имитация AI рекомендаций
  const recommendations = [
    {
      id: '1',
      type: 'property',
      title: 'Рекомендуем для вас',
      properties: properties.slice(0, 2),
      reason: 'На основе ваших предпочтений',
      confidence: 0.85
    },
    {
      id: '2',
      type: 'destination',
      title: 'Популярные направления',
      destinations: [
        { name: 'Москва', score: 0.9 },
        { name: 'Санкт-Петербург', score: 0.8 },
        { name: 'Сочи', score: 0.7 }
      ],
      reason: 'Тренды сезона',
      confidence: 0.75
    }
  ];

  res.json({
    success: true,
    data: recommendations
  });
});

// Notifications routes
app.get('/api/notifications', (req, res) => {
  const userNotifications = notifications.filter(n => n.userId === '1');
  
  res.json({
    success: true,
    data: userNotifications
  });
});

app.put('/api/notifications/:id/read', (req, res) => {
  const notification = notifications.find(n => n.id === req.params.id);
  
  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Уведомление не найдено'
    });
  }

  notification.isRead = true;

  res.json({
    success: true,
    message: 'Уведомление отмечено как прочитанное',
    data: notification
  });
});

// User routes
app.get('/api/users/profile', (req, res) => {
  const user = users.find(u => u.id === '1');
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Пользователь не найден'
    });
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint не найден',
    path: req.originalUrl,
    method: req.method
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'Внутренняя ошибка сервера',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Что-то пошло не так'
  });
});

const PORT = process.env.PORT || 5001;

if (process.env.NODE_ENV === 'production') {
  // Для Vercel
  module.exports = app;
} else {
  // Для локальной разработки
  server.listen(PORT, () => {
    console.log(`🚀 UltiBooking сервер (Production) запущен на порту ${PORT}`);
    console.log(`🌐 API доступно по адресу: http://localhost:${PORT}`);
    console.log(`🔌 WebSocket сервер активен`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`💳 Stripe платежи активны`);
    console.log(`₿ Крипто-платежи активны`);
    console.log(`🤖 AI рекомендации активны`);
    console.log(`🌍 Режим: ${process.env.NODE_ENV || 'development'}`);
  });
} 