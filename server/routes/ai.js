const express = require('express');
const { 
  generateRecommendations,
  predictPrice,
  analyzeReviews,
  getChatbotResponse,
  generatePropertyDescription,
  analyzeUserPreferences,
  analyzeDynamicPricing,
  analyzeMarketTrends,
  generatePersonalizedNotifications,
  optimizeSearch
} = require('../controllers/aiController');

const { authMiddleware, optionalAuth, requireEmailVerification } = require('../middleware/auth');

const router = express.Router();

// Public AI routes (no auth required)
router.post('/chatbot', getChatbotResponse);
router.post('/predict-price', predictPrice);
router.get('/market-trends', analyzeMarketTrends);

// Routes with optional auth (better results for logged-in users)
router.get('/recommendations', optionalAuth, generateRecommendations);
router.post('/analyze-reviews', optionalAuth, analyzeReviews);
router.post('/optimize-search', optionalAuth, optimizeSearch);

// Protected routes (require authentication and email verification)
router.use(authMiddleware);
router.use(requireEmailVerification);

router.post('/generate-description', generatePropertyDescription);
router.get('/user-preferences', analyzeUserPreferences);
router.post('/dynamic-pricing', analyzeDynamicPricing);
router.get('/notifications', generatePersonalizedNotifications);

module.exports = router;