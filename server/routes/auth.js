const express = require('express');
const rateLimit = require('express-rate-limit');
const {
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
} = require('../controllers/authController');

const { authMiddleware, requireEmailVerification } = require('../middleware/auth');

const router = express.Router();

// Rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs for auth routes
  message: {
    success: false,
    message: 'Слишком много попыток авторизации, попробуйте позже',
    error: 'AUTH_RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const passwordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // limit each IP to 3 password reset requests per hour
  message: {
    success: false,
    message: 'Слишком много запросов на сброс пароля, попробуйте позже',
    error: 'PASSWORD_RESET_LIMIT_EXCEEDED'
  }
});

// Public routes
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', passwordLimiter, forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/verify-email/:token', verifyEmail);

// Protected routes (require authentication)
router.use(authMiddleware); // Apply auth middleware to all routes below

router.get('/me', getMe);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.post('/logout', logout);
router.get('/stats', getUserStats);

// Routes that require email verification
router.get('/verified-only', requireEmailVerification, (req, res) => {
  res.json({
    success: true,
    message: 'Доступ только для пользователей с подтвержденным email',
    data: {
      user: req.user
    }
  });
});

module.exports = router;