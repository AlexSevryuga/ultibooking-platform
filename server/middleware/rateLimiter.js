const rateLimit = require('express-rate-limit');

// Общий лимитер для всех запросов
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов с одного IP
  message: {
    error: 'Слишком много запросов с этого IP, попробуйте позже.',
    retryAfter: Math.ceil(15 * 60 / 1000) // время в секундах
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Строгий лимитер для аутентификации
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // максимум 5 попыток входа
  message: {
    error: 'Слишком много попыток входа, попробуйте позже.',
    retryAfter: Math.ceil(15 * 60 / 1000)
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Лимитер для API запросов
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 минута
  max: 30, // максимум 30 запросов в минуту
  message: {
    error: 'Превышен лимит API запросов, попробуйте позже.',
    retryAfter: Math.ceil(60 / 1000)
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Лимитер для загрузки файлов
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 час
  max: 10, // максимум 10 загрузок в час
  message: {
    error: 'Превышен лимит загрузки файлов, попробуйте позже.',
    retryAfter: Math.ceil(60 * 60 / 1000)
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  generalLimiter,
  authLimiter,
  apiLimiter,
  uploadLimiter
}; 