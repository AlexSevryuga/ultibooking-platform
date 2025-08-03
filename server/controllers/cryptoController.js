const axios = require('axios');
const crypto = require('crypto');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const Booking = require('../models/Booking');
const config = require('../config/config');

// Supported cryptocurrencies
const SUPPORTED_CURRENCIES = [
  { symbol: 'BTC', name: 'Bitcoin', network: 'bitcoin' },
  { symbol: 'ETH', name: 'Ethereum', network: 'ethereum' },
  { symbol: 'USDT', name: 'Tether', network: 'ethereum' },
  { symbol: 'BNB', name: 'Binance Coin', network: 'binance-smart-chain' },
  { symbol: 'LTC', name: 'Litecoin', network: 'litecoin' },
  { symbol: 'MATIC', name: 'Polygon', network: 'polygon-pos' }
];

// Get current crypto prices
const getCryptoPrices = asyncHandler(async (req, res) => {
  try {
    const symbols = SUPPORTED_CURRENCIES.map(c => c.symbol.toLowerCase()).join(',');
    
    // Mock data for development (replace with real CoinGecko API call)
    const mockPrices = {
      bitcoin: { usd: 45000, rub: 4200000 },
      ethereum: { usd: 3200, rub: 298000 },
      tether: { usd: 1, rub: 93 },
      'binancecoin': { usd: 320, rub: 29800 },
      litecoin: { usd: 95, rub: 8835 },
      'matic-network': { usd: 0.85, rub: 79 }
    };

    const prices = SUPPORTED_CURRENCIES.map(currency => ({
      symbol: currency.symbol,
      name: currency.name,
      network: currency.network,
      price: {
        usd: mockPrices[currency.symbol.toLowerCase() === 'bnb' ? 'binancecoin' : 
                      currency.symbol.toLowerCase() === 'matic' ? 'matic-network' :
                      currency.name.toLowerCase()]?.usd || 0,
        rub: mockPrices[currency.symbol.toLowerCase() === 'bnb' ? 'binancecoin' : 
                      currency.symbol.toLowerCase() === 'matic' ? 'matic-network' :
                      currency.name.toLowerCase()]?.rub || 0
      },
      change24h: Math.random() * 10 - 5, // Mock 24h change
      lastUpdated: new Date()
    }));

    res.json({
      success: true,
      data: {
        prices,
        lastUpdated: new Date()
      }
    });
  } catch (error) {
    throw new AppError('Ошибка получения курсов криптовалют', 500, 'CRYPTO_PRICE_ERROR');
  }
});

// Create crypto payment
const createCryptoPayment = asyncHandler(async (req, res) => {
  const { bookingId, cryptoCurrency, walletAddress } = req.body;

  if (!bookingId || !cryptoCurrency || !walletAddress) {
    throw new AppError('Все поля обязательны', 400, 'MISSING_FIELDS');
  }

  // Validate cryptocurrency
  const supportedCurrency = SUPPORTED_CURRENCIES.find(c => c.symbol === cryptoCurrency.toUpperCase());
  if (!supportedCurrency) {
    throw new AppError('Неподдерживаемая криптовалюта', 400, 'UNSUPPORTED_CURRENCY');
  }

  // Find booking
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new AppError('Бронирование не найдено', 404, 'BOOKING_NOT_FOUND');
  }

  // Check if user owns this booking
  if (booking.userId.toString() !== req.user._id.toString()) {
    throw new AppError('Доступ запрещен', 403, 'ACCESS_DENIED');
  }

  // Get current crypto price (mock)
  const rubAmount = booking.totalAmount;
  const cryptoPrice = await getMockCryptoPrice(cryptoCurrency, 'RUB');
  const cryptoAmount = rubAmount / cryptoPrice;

  // Generate payment details
  const paymentDetails = {
    paymentId: crypto.randomBytes(16).toString('hex'),
    currency: cryptoCurrency.toUpperCase(),
    amount: parseFloat(cryptoAmount.toFixed(8)),
    rubAmount: rubAmount,
    exchangeRate: cryptoPrice,
    senderWallet: walletAddress,
    recipientWallet: generateMockWallet(cryptoCurrency),
    network: supportedCurrency.network,
    networkFee: calculateNetworkFee(cryptoCurrency),
    expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
    qrCode: `crypto:${cryptoCurrency.toLowerCase()}:${generateMockWallet(cryptoCurrency)}?amount=${cryptoAmount}`,
    instructions: [
      `Отправьте точно ${cryptoAmount.toFixed(8)} ${cryptoCurrency}`,
      `На адрес: ${generateMockWallet(cryptoCurrency)}`,
      `Сеть: ${supportedCurrency.network}`,
      'Платеж будет подтвержден автоматически после 3 подтверждений'
    ]
  };

  // Update booking with crypto payment info
  booking.paymentMethod = 'crypto';
  booking.paymentStatus = 'pending';
  booking.paymentId = paymentDetails.paymentId;
  booking.cryptoPayment = {
    currency: cryptoCurrency.toUpperCase(),
    walletAddress: paymentDetails.recipientWallet,
    amount: cryptoAmount,
    exchangeRate: cryptoPrice,
    networkFee: paymentDetails.networkFee
  };

  await booking.save();

  res.json({
    success: true,
    message: 'Детали криптоплатежа созданы',
    data: {
      payment: paymentDetails
    }
  });
});

// Verify crypto payment
const verifyPayment = asyncHandler(async (req, res) => {
  const { paymentId, transactionHash } = req.body;

  if (!paymentId || !transactionHash) {
    throw new AppError('ID платежа и хеш транзакции обязательны', 400, 'MISSING_FIELDS');
  }

  // Find booking by payment ID
  const booking = await Booking.findOne({ paymentId });
  if (!booking) {
    throw new AppError('Платеж не найден', 404, 'PAYMENT_NOT_FOUND');
  }

  // Check if user owns this booking
  if (booking.userId.toString() !== req.user._id.toString()) {
    throw new AppError('Доступ запрещен', 403, 'ACCESS_DENIED');
  }

  // Mock transaction verification (in production, verify on blockchain)
  const isValidTransaction = await mockVerifyTransaction(transactionHash, booking.cryptoPayment);

  if (isValidTransaction) {
    // Update booking status
    booking.paymentStatus = 'completed';
    booking.status = 'confirmed';
    booking.confirmedAt = new Date();
    booking.cryptoPayment.transactionHash = transactionHash;

    await booking.save();

    res.json({
      success: true,
      message: 'Платеж подтвержден успешно',
      data: {
        booking: {
          id: booking._id,
          status: booking.status,
          paymentStatus: booking.paymentStatus,
          transactionHash: transactionHash
        }
      }
    });
  } else {
    throw new AppError('Транзакция не найдена или недействительна', 400, 'INVALID_TRANSACTION');
  }
});

// Get wallet balance (mock)
const getWalletBalance = asyncHandler(async (req, res) => {
  const { address } = req.params;
  const { currency = 'BTC' } = req.query;

  if (!address) {
    throw new AppError('Адрес кошелька обязателен', 400, 'ADDRESS_REQUIRED');
  }

  // Mock wallet balance
  const balance = {
    address,
    currency: currency.toUpperCase(),
    balance: Math.random() * 10, // Mock balance
    balanceUSD: Math.random() * 450000,
    balanceRUB: Math.random() * 42000000,
    lastUpdated: new Date(),
    network: SUPPORTED_CURRENCIES.find(c => c.symbol === currency.toUpperCase())?.network || 'unknown'
  };

  res.json({
    success: true,
    data: {
      balance
    }
  });
});

// Get transaction history
const getTransactionHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, currency } = req.query;
  const userId = req.user._id;

  // Get bookings with crypto payments
  let filter = {
    userId,
    paymentMethod: 'crypto',
    'cryptoPayment.transactionHash': { $exists: true }
  };

  if (currency) {
    filter['cryptoPayment.currency'] = currency.toUpperCase();
  }

  const bookings = await Booking.find(filter)
    .populate('propertyId', 'title location')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  const transactions = bookings.map(booking => ({
    id: booking._id,
    transactionHash: booking.cryptoPayment.transactionHash,
    currency: booking.cryptoPayment.currency,
    amount: booking.cryptoPayment.amount,
    rubAmount: booking.totalAmount,
    exchangeRate: booking.cryptoPayment.exchangeRate,
    networkFee: booking.cryptoPayment.networkFee,
    status: booking.paymentStatus,
    property: booking.propertyId,
    createdAt: booking.createdAt,
    confirmedAt: booking.confirmedAt
  }));

  res.json({
    success: true,
    data: {
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: transactions.length
      }
    }
  });
});

// Get supported currencies
const getSupportedCurrencies = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      currencies: SUPPORTED_CURRENCIES,
      total: SUPPORTED_CURRENCIES.length
    }
  });
});

// Get exchange rate
const exchangeRate = asyncHandler(async (req, res) => {
  const { from, to } = req.params;

  if (!from || !to) {
    throw new AppError('Валютные пары обязательны', 400, 'CURRENCIES_REQUIRED');
  }

  // Mock exchange rates
  const rates = {
    'BTC-RUB': 4200000,
    'ETH-RUB': 298000,
    'USDT-RUB': 93,
    'BNB-RUB': 29800,
    'LTC-RUB': 8835,
    'MATIC-RUB': 79
  };

  const rateKey = `${from.toUpperCase()}-${to.toUpperCase()}`;
  const rate = rates[rateKey] || 1;

  res.json({
    success: true,
    data: {
      from: from.toUpperCase(),
      to: to.toUpperCase(),
      rate,
      lastUpdated: new Date()
    }
  });
});

// Helper functions
async function getMockCryptoPrice(currency, fiat = 'USD') {
  const prices = {
    'BTC': { USD: 45000, RUB: 4200000 },
    'ETH': { USD: 3200, RUB: 298000 },
    'USDT': { USD: 1, RUB: 93 },
    'BNB': { USD: 320, RUB: 29800 },
    'LTC': { USD: 95, RUB: 8835 },
    'MATIC': { USD: 0.85, RUB: 79 }
  };

  return prices[currency.toUpperCase()]?.[fiat.toUpperCase()] || 0;
}

function generateMockWallet(currency) {
  const prefixes = {
    'BTC': '1',
    'ETH': '0x',
    'USDT': '0x',
    'BNB': '0x',
    'LTC': 'L',
    'MATIC': '0x'
  };

  const prefix = prefixes[currency.toUpperCase()] || '0x';
  const randomPart = crypto.randomBytes(16).toString('hex');
  
  return prefix + randomPart;
}

function calculateNetworkFee(currency) {
  const fees = {
    'BTC': 0.0001,
    'ETH': 0.002,
    'USDT': 5,
    'BNB': 0.001,
    'LTC': 0.001,
    'MATIC': 0.01
  };

  return fees[currency.toUpperCase()] || 0.001;
}

async function mockVerifyTransaction(txHash, cryptoPayment) {
  // Mock verification - in production, verify on actual blockchain
  return txHash && txHash.length > 10 && cryptoPayment;
}

module.exports = {
  getCryptoPrices,
  createCryptoPayment,
  verifyPayment,
  getWalletBalance,
  getTransactionHistory,
  getSupportedCurrencies,
  exchangeRate
};