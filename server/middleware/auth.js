const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/config');

// Middleware для проверки JWT токена
const authMiddleware = async (req, res, next) => {
  try {
    // Получаем токен из заголовка
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Токен доступа отсутствует, доступ запрещен'
      });
    }

    // Проверяем токен
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Находим пользователя
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    // Проверяем, активен ли аккаунт
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Аккаунт деактивирован'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Токен истек',
        code: 'TOKEN_EXPIRED'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Недействительный токен'
      });
    }

    console.error('Auth Middleware Error:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка сервера при проверке авторизации'
    });
  }
};

// Middleware для проверки ролей
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не авторизован'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Недостаточно прав доступа'
      });
    }

    next();
  };
};

// Middleware для проверки владения ресурсом
const requireOwnership = (Model, paramName = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[paramName];
      const resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Ресурс не найден'
        });
      }

      // Проверяем владение или роль админа
      if (resource.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Доступ запрещен'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership Middleware Error:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера при проверке владения'
      });
    }
  };
};

// Middleware для опциональной авторизации
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, config.jwt.secret);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Игнорируем ошибки для опциональной авторизации
    next();
  }
};

// Middleware для проверки подтверждения email
const requireEmailVerification = (req, res, next) => {
  if (!req.user.emailVerified) {
    return res.status(403).json({
      success: false,
      message: 'Необходимо подтвердить email адрес',
      code: 'EMAIL_NOT_VERIFIED'
    });
  }
  next();
};

// Middleware для проверки блокировки пользователя
const checkUserStatus = (req, res, next) => {
  if (req.user.isBlocked) {
    return res.status(403).json({
      success: false,
      message: 'Ваш аккаунт заблокирован',
      code: 'USER_BLOCKED'
    });
  }
  next();
};

module.exports = {
  authMiddleware,
  requireRole,
  requireOwnership,
  optionalAuth,
  requireEmailVerification,
  checkUserStatus
};