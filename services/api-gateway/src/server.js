const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const { Server } = require('socket.io');
const http = require('http');
const Redis = require('redis');
const winston = require('winston');
require('dotenv').config({ path: './config.env' });

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Настройка логирования
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Подключение к Redis
const redis = Redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redis.on('error', (err) => {
  logger.error('Redis connection error:', err);
});

redis.connect();

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "ws:", "wss:"]
    }
  }
}));

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));

app.use(compression());
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 1000, // максимум 1000 запросов на IP
  message: {
    error: 'Слишком много запросов с вашего IP. Попробуйте позже.',
    retryAfter: '15 минут'
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: new (require('express-rate-limit/dist/stores/redis-store'))(redis)
});

app.use(limiter);

// Строгое ограничение для авторизации
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    error: 'Слишком много попыток входа. Попробуйте через 15 минут.'
  }
});

// Middleware для логирования запросов
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request processed', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });
    
    // Сохраняем метрики в Redis
    redis.hincrby('api:metrics:requests', `${req.method}:${res.statusCode}`, 1);
    redis.hincrby('api:metrics:response_times', req.path, duration);
  });
  
  next();
});

// Настройки сервисов
const services = {
  auth: {
    target: process.env.AUTH_SERVICE_URL || 'http://localhost:8001',
    changeOrigin: true,
    pathRewrite: {
      '^/api/auth': ''
    }
  },
  booking: {
    target: process.env.BOOKING_SERVICE_URL || 'http://localhost:8002',
    changeOrigin: true,
    pathRewrite: {
      '^/api/booking': ''
    }
  },
  recommendations: {
    target: process.env.RECOMMENDATION_SERVICE_URL || 'http://localhost:8003',
    changeOrigin: true,
    pathRewrite: {
      '^/api/recommendations': ''
    }
  },
  payment: {
    target: process.env.PAYMENT_SERVICE_URL || 'http://localhost:8004',
    changeOrigin: true,
    pathRewrite: {
      '^/api/payment': ''
    }
  },
  reviews: {
    target: process.env.REVIEW_SERVICE_URL || 'http://localhost:8005',
    changeOrigin: true,
    pathRewrite: {
      '^/api/reviews': ''
    }
  }
};

// Маршруты прокси
app.use('/api/auth', authLimiter, createProxyMiddleware(services.auth));
app.use('/api/booking', createProxyMiddleware(services.booking));
app.use('/api/recommendations', createProxyMiddleware(services.recommendations));
app.use('/api/payment', createProxyMiddleware(services.payment));
app.use('/api/reviews', createProxyMiddleware(services.reviews));

// WebSocket для реального времени
io.on('connection', (socket) => {
  logger.info(`Пользователь подключился: ${socket.id}`);
  
  // Присоединение к комнатам пользователя
  socket.on('join-user-room', (userId) => {
    socket.join(`user:${userId}`);
    logger.info(`Пользователь ${userId} присоединился к своей комнате`);
  });
  
  // Присоединение к комнате бронирования
  socket.on('join-booking-room', (bookingId) => {
    socket.join(`booking:${bookingId}`);
    logger.info(`Присоединение к комнате бронирования: ${bookingId}`);
  });
  
  // Обновления поиска в реальном времени
  socket.on('search-update', (data) => {
    socket.to('search-room').emit('search-results', data);
  });
  
  // Уведомления о новых сообщениях
  socket.on('new-message', (data) => {
    io.to(`booking:${data.bookingId}`).emit('message-received', data);
  });
  
  // Обновления бронирования
  socket.on('booking-update', (data) => {
    io.to(`user:${data.userId}`).emit('booking-status-changed', data);
    io.to(`user:${data.hostId}`).emit('booking-status-changed', data);
  });
  
  socket.on('disconnect', () => {
    logger.info(`Пользователь отключился: ${socket.id}`);
  });
});

// Маршруты для мониторинга
app.get('/health', async (req, res) => {
  try {
    // Проверяем Redis
    await redis.ping();
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        redis: 'connected',
        gateway: 'running'
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

app.get('/metrics', async (req, res) => {
  try {
    const requests = await redis.hgetall('api:metrics:requests');
    const responseTimes = await redis.hgetall('api:metrics:response_times');
    
    res.json({
      requests: requests || {},
      responseTimes: responseTimes || {},
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API для получения информации о сервисах
app.get('/api/services', (req, res) => {
  res.json({
    services: Object.keys(services),
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Middleware для обработки ошибок
app.use((error, req, res, next) => {
  logger.error('Ошибка API Gateway:', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method
  });
  
  res.status(500).json({
    error: 'Внутренняя ошибка сервера',
    requestId: req.headers['x-request-id'] || 'unknown'
  });
});

// 404 обработчик
app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
    path: req.path,
    method: req.method
  });
});

const PORT = process.env.PORT || 8000;

server.listen(PORT, () => {
  logger.info(`🚀 API Gateway запущен на порту ${PORT}`);
  logger.info(`🔗 WebSocket сервер готов для подключений`);
  logger.info(`📊 Панель мониторинга: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('Получен SIGTERM. Завершение работы...');
  server.close(() => {
    redis.disconnect();
    logger.info('API Gateway остановлен');
  });
});

module.exports = { app, io, redis };
