const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const config = require('../config/config');

// Register new user
const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, phone, role } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new AppError('Пользователь с таким email уже существует', 400, 'USER_EXISTS');
  }

  // Create user
  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    phone,
    role: role || 'user'
  });

  // Generate tokens
  const token = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();

  // Remove password from response
  user.password = undefined;

  res.status(201).json({
    success: true,
    message: 'Пользователь успешно зарегистрирован',
    data: {
      user,
      token,
      refreshToken
    }
  });
});

// Login user
const login = asyncHandler(async (req, res) => {
  const { email, password, deviceInfo } = req.body;

  // Validate input
  if (!email || !password) {
    throw new AppError('Пожалуйста, введите email и пароль', 400, 'MISSING_CREDENTIALS');
  }

  // Find user with password
  const user = await User.findByEmail(email).select('+password');
  if (!user) {
    throw new AppError('Неверные учетные данные', 401, 'INVALID_CREDENTIALS');
  }

  // Check if account is locked
  if (user.isLocked()) {
    throw new AppError('Аккаунт временно заблокирован из-за множественных неудачных попыток входа', 423, 'ACCOUNT_LOCKED');
  }

  // Check if account is active
  if (!user.isActive) {
    throw new AppError('Аккаунт деактивирован', 401, 'ACCOUNT_DEACTIVATED');
  }

  if (user.isBlocked) {
    throw new AppError('Аккаунт заблокирован', 401, 'ACCOUNT_BLOCKED');
  }

  // Check password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    await user.incLoginAttempts();
    throw new AppError('Неверные учетные данные', 401, 'INVALID_CREDENTIALS');
  }

  // Reset login attempts on successful login
  await user.resetLoginAttempts();

  // Update last login and device info
  const updateData = {
    lastLogin: new Date()
  };

  if (deviceInfo) {
    const deviceExists = user.devices.find(d => d.deviceId === deviceInfo.deviceId);
    if (!deviceExists) {
      user.devices.push({
        ...deviceInfo,
        ip: req.ip,
        lastAccess: new Date()
      });
    } else {
      deviceExists.lastAccess = new Date();
      deviceExists.ip = req.ip;
    }
  }

  await user.updateOne(updateData);

  // Generate tokens
  const token = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();

  // Remove password from response
  user.password = undefined;

  res.json({
    success: true,
    message: 'Успешный вход в систему',
    data: {
      user,
      token,
      refreshToken
    }
  });
});

// Refresh token
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Refresh токен обязателен', 400, 'MISSING_REFRESH_TOKEN');
  }

  try {
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      throw new AppError('Пользователь не найден или неактивен', 401, 'USER_NOT_FOUND');
    }

    const newToken = user.generateAuthToken();
    const newRefreshToken = user.generateRefreshToken();

    res.json({
      success: true,
      message: 'Токен обновлен',
      data: {
        token: newToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    throw new AppError('Недействительный refresh токен', 401, 'INVALID_REFRESH_TOKEN');
  }
});

// Get current user
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.json({
    success: true,
    data: {
      user
    }
  });
});

// Update profile
const updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = [
    'firstName', 'lastName', 'phone', 'avatar', 'profile',
    'preferences', 'cryptoWallets'
  ];

  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    updates,
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Профиль обновлен',
    data: {
      user
    }
  });
});

// Change password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new AppError('Укажите текущий и новый пароль', 400, 'MISSING_PASSWORDS');
  }

  const user = await User.findById(req.user._id).select('+password');
  
  // Check current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new AppError('Неверный текущий пароль', 400, 'INVALID_CURRENT_PASSWORD');
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Пароль успешно изменен'
  });
});

// Forgot password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findByEmail(email);
  if (!user) {
    throw new AppError('Пользователь с таким email не найден', 404, 'USER_NOT_FOUND');
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  user.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

  await user.save();

  // In production, send email with reset link
  // For now, return token for testing
  res.json({
    success: true,
    message: 'Токен сброса пароля отправлен на email',
    ...(process.env.NODE_ENV === 'development' && { resetToken })
  });
});

// Reset password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    throw new AppError('Токен и новый пароль обязательны', 400, 'MISSING_DATA');
  }

  // Hash token to compare with stored hash
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) {
    throw new AppError('Недействительный или истекший токен', 400, 'INVALID_TOKEN');
  }

  // Set new password
  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  // Generate new auth token
  const authToken = user.generateAuthToken();

  res.json({
    success: true,
    message: 'Пароль успешно сброшен',
    data: {
      token: authToken
    }
  });
});

// Logout (invalidate token - in production use token blacklist)
const logout = asyncHandler(async (req, res) => {
  // In production, add token to blacklist
  // For now, just send success response
  
  res.json({
    success: true,
    message: 'Успешный выход из системы'
  });
});

// Verify email
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;

  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpire: { $gt: Date.now() }
  });

  if (!user) {
    throw new AppError('Недействительный или истекший токен подтверждения', 400, 'INVALID_VERIFICATION_TOKEN');
  }

  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;

  await user.save();

  res.json({
    success: true,
    message: 'Email успешно подтвержден'
  });
});

// Get user stats
const getUserStats = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  const stats = {
    profileCompletion: user.profileCompletion,
    totalBookings: user.stats.totalBookings,
    totalSpent: user.stats.totalSpent,
    averageRating: user.stats.averageRating,
    reviewsCount: user.stats.reviewsCount,
    memberSince: user.createdAt,
    lastLogin: user.lastLogin,
    emailVerified: user.emailVerified,
    phoneVerified: user.phoneVerified
  };

  res.json({
    success: true,
    data: {
      stats
    }
  });
});

module.exports = {
  register,
  login,
  refreshToken,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  logout,
  verifyEmail,
  getUserStats
};