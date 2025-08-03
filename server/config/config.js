// UltiBooking Platform Configuration
require('dotenv').config();

const config = {
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:3000'
  },

  // Database Configuration
  database: {
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/ultibooking',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379'
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'ultibooking_development_secret',
    expiresIn: process.env.JWT_EXPIRE || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'ultibooking_refresh_development'
  },

  // Email Configuration
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  },

  // Payment Configuration
  payments: {
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY || '',
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || ''
    },
    paypal: {
      clientId: process.env.PAYPAL_CLIENT_ID || '',
      clientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
      mode: process.env.PAYPAL_MODE || 'sandbox'
    },
    crypto: {
      enabled: process.env.ENABLE_CRYPTO_PAYMENTS === 'true',
      supportedCoins: ['BTC', 'ETH', 'USDT', 'BNB', 'LTC', 'MATIC'],
      confirmations: {
        BTC: 3,
        ETH: 12,
        USDT: 12,
        BNB: 15,
        LTC: 6,
        MATIC: 200
      }
    }
  },

  // Google APIs
  google: {
    mapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
    placesApiKey: process.env.GOOGLE_PLACES_API_KEY || ''
  },

  // OpenAI Configuration
  openai: {
    apiKey: process.env.OPENAI_API_KEY || 'sk-or-vv-47583171b60ee7892fe8879d61293e567d360914ea23998ca73b50e0350c5f95',
    model: process.env.OPENAI_MODEL || 'gpt-4'
  },

  // Crypto Configuration
  crypto: {
    coinGeckoApiKey: process.env.COINGECKO_API_KEY || '',
    web3ProviderUrl: process.env.WEB3_PROVIDER_URL || 'https://mainnet.infura.io/v3/your_project_id'
  },

  // Security Configuration
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
    rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW) || 900000, // 15 minutes
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX) || 100
  },

  // File Upload Configuration
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760, // 10MB
    uploadPath: process.env.UPLOAD_PATH || './uploads'
  },

  // Feature Flags
  features: {
    aiRecommendations: process.env.ENABLE_AI_RECOMMENDATIONS === 'true',
    cryptoPayments: process.env.ENABLE_CRYPTO_PAYMENTS === 'true',
    vrTours: process.env.ENABLE_VR_TOURS === 'true',
    realTimeNotifications: process.env.ENABLE_REAL_TIME_NOTIFICATIONS === 'true'
  },

  // Default values for development
  development: {
    JWT_SECRET: 'ultibooking_development_secret_key_2025',
    MONGODB_URI: 'mongodb://localhost:27017/ultibooking_dev',
    REDIS_URL: 'redis://localhost:6379'
  }
};

// Use development defaults if in development mode
if (config.server.nodeEnv === 'development') {
  config.jwt.secret = config.jwt.secret || config.development.JWT_SECRET;
  config.database.mongoUri = config.database.mongoUri || config.development.MONGODB_URI;
  config.database.redisUrl = config.database.redisUrl || config.development.REDIS_URL;
}

module.exports = config;