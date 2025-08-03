const express = require('express');
const { 
  getCryptoPrices,
  createCryptoPayment,
  verifyPayment,
  getWalletBalance,
  getTransactionHistory,
  getSupportedCurrencies,
  exchangeRate
} = require('../controllers/cryptoController');

const { authMiddleware, optionalAuth, requireEmailVerification } = require('../middleware/auth');

const router = express.Router();

// Public crypto routes
router.get('/prices', getCryptoPrices);
router.get('/supported-currencies', getSupportedCurrencies);
router.get('/exchange-rate/:from/:to', exchangeRate);

// Routes with optional auth
router.get('/wallet-balance/:address', optionalAuth, getWalletBalance);

// Protected routes (require authentication and email verification)
router.use(authMiddleware);
router.use(requireEmailVerification);

router.post('/payment', createCryptoPayment);
router.post('/verify-payment', verifyPayment);
router.get('/transactions', getTransactionHistory);

module.exports = router;