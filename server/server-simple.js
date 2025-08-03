const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
const http = require('http');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"]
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
      scriptSrc: ["'self'"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Слишком много запросов с этого IP, попробуйте позже.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// CORS configuration
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:8080',
    'https://ultibooking.vercel.app'
  ],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan('combined'));

// In-memory data storage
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
    service: 'UltiBooking API (Simple)',
    version: '1.0.0'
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
    userId: '1', // Mock user ID
    propertyId,
    checkIn,
    checkOut,
    guests: parseInt(guests),
    totalPrice: property.price * 2, // Mock calculation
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

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('🔌 Пользователь подключился:', socket.id);

  socket.on('join-user-room', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`👤 Пользователь ${userId} присоединился к комнате`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Пользователь отключился:', socket.id);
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

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`🚀 UltiBooking сервер (Simple) запущен на порту ${PORT}`);
  console.log(`🌐 API доступно по адресу: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket сервер активен`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

module.exports = { app, io }; 