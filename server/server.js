const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
const http = require('http');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/booking');
const propertyRoutes = require('./routes/property');
const userRoutes = require('./routes/user');
const aiRoutes = require('./routes/ai');
const cryptoRoutes = require('./routes/crypto');
const paymentRoutes = require('./routes/payments');
const notificationRoutes = require('./routes/notifications');

// Import middleware
const { authMiddleware } = require('./middleware/auth');
const { errorHandler } = require('./middleware/errorHandler');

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

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ultibooking', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('🟢 MongoDB подключен успешно');
})
.catch((err) => {
  console.error('❌ Ошибка подключения к MongoDB:', err);
  process.exit(1);
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'UltiBooking API',
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/crypto', cryptoRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/notifications', notificationRoutes);

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('🔌 Пользователь подключился:', socket.id);

  // Join user to their personal room
  socket.on('join-user-room', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`👤 Пользователь ${userId} присоединился к комнате`);
  });

  // Handle real-time booking updates
  socket.on('booking-update', (data) => {
    // Broadcast to property owner
    socket.to(`user-${data.ownerId}`).emit('new-booking', data);
    console.log('📋 Обновление бронирования отправлено');
  });

  // Handle price alerts
  socket.on('subscribe-price-alerts', (propertyId) => {
    socket.join(`property-${propertyId}`);
    console.log(`💰 Подписка на уведомления о ценах для объекта ${propertyId}`);
  });

  // AI recommendations real-time
  socket.on('get-ai-recommendations', async (userId) => {
    try {
      // Here we would call AI service
      const recommendations = await generateAIRecommendations(userId);
      socket.emit('ai-recommendations', recommendations);
    } catch (error) {
      socket.emit('ai-error', { message: 'Ошибка получения рекомендаций' });
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 Пользователь отключился:', socket.id);
  });
});

// Placeholder for AI recommendations (will be implemented later)
async function generateAIRecommendations(userId) {
  return {
    message: 'AI рекомендации будут добавлены в следующей версии',
    userId,
    timestamp: new Date()
  };
}

// Error handling middleware
app.use(errorHandler);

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
  console.log(`🚀 UltiBooking сервер запущен на порту ${PORT}`);
  console.log(`🌐 API доступно по адресу: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket сервер активен`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Получен сигнал SIGTERM, завершаем сервер...');
  server.close(() => {
    console.log('✅ HTTP сервер закрыт');
    mongoose.connection.close(false, () => {
      console.log('✅ MongoDB соединение закрыто');
      process.exit(0);
    });
  });
});

module.exports = { app, io };