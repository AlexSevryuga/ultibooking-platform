// Error Handler Middleware
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error('🚨 Error:', err.message);
  console.error('Stack:', err.stack);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Ресурс не найден';
    return res.status(404).json({
      success: false,
      message,
      error: 'INVALID_ID'
    });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    let message = 'Дублирующиеся данные';
    
    if (err.keyValue.email) {
      message = 'Пользователь с таким email уже существует';
    }
    
    return res.status(400).json({
      success: false,
      message,
      error: 'DUPLICATE_FIELD'
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      message: 'Ошибка валидации данных',
      errors: messages,
      error: 'VALIDATION_ERROR'
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Недействительный токен',
      error: 'INVALID_TOKEN'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Токен истек',
      error: 'TOKEN_EXPIRED'
    });
  }

  // MongoDB connection errors
  if (err.name === 'MongoNetworkError' || err.name === 'MongoTimeoutError') {
    return res.status(503).json({
      success: false,
      message: 'Проблемы с подключением к базе данных',
      error: 'DATABASE_CONNECTION_ERROR'
    });
  }

  // Rate limiting error
  if (err.status === 429) {
    return res.status(429).json({
      success: false,
      message: 'Слишком много запросов, попробуйте позже',
      error: 'RATE_LIMIT_EXCEEDED'
    });
  }

  // File upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Размер файла превышает допустимый лимит',
      error: 'FILE_TOO_LARGE'
    });
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      success: false,
      message: 'Неожиданный файл',
      error: 'UNEXPECTED_FILE'
    });
  }

  // Stripe errors
  if (err.type && err.type.includes('Stripe')) {
    return res.status(400).json({
      success: false,
      message: 'Ошибка платежной системы',
      error: 'PAYMENT_ERROR',
      details: err.message
    });
  }

  // OpenAI API errors
  if (err.response && err.response.status === 429 && err.response.data && err.response.data.error) {
    return res.status(429).json({
      success: false,
      message: 'Превышен лимит запросов к AI сервису',
      error: 'AI_RATE_LIMIT_EXCEEDED'
    });
  }

  if (err.response && err.response.status === 401 && err.response.data && err.response.data.error) {
    return res.status(500).json({
      success: false,
      message: 'Ошибка конфигурации AI сервиса',
      error: 'AI_CONFIG_ERROR'
    });
  }

  // Custom application errors
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.code || 'APPLICATION_ERROR'
    });
  }

  // Default server error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Внутренняя ошибка сервера';

  res.status(statusCode).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Внутренняя ошибка сервера' : message,
    error: 'INTERNAL_SERVER_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Custom Error class
class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 404 handler
const notFound = (req, res, next) => {
  const error = new AppError(`Не найден - ${req.originalUrl}`, 404, 'NOT_FOUND');
  next(error);
};

module.exports = {
  errorHandler,
  asyncHandler,
  AppError,
  notFound
};