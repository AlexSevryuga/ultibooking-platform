const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  reviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  revieweeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['guest-to-host', 'host-to-guest'],
    required: true
  },
  ratings: {
    overall: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    cleanliness: {
      type: Number,
      min: 1,
      max: 5
    },
    accuracy: {
      type: Number,
      min: 1,
      max: 5
    },
    communication: {
      type: Number,
      min: 1,
      max: 5
    },
    location: {
      type: Number,
      min: 1,
      max: 5
    },
    checkIn: {
      type: Number,
      min: 1,
      max: 5
    },
    value: {
      type: Number,
      min: 1,
      max: 5
    },
    sustainability: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  content: {
    title: {
      type: String,
      required: true,
      maxlength: 100
    },
    text: {
      type: String,
      required: true,
      maxlength: 2000
    },
    highlights: [{
      category: {
        type: String,
        enum: ['loved', 'improved', 'location', 'value', 'cleanliness', 'communication']
      },
      text: String
    }],
    photos: [{
      url: String,
      caption: String,
      uploadedAt: { type: Date, default: Date.now }
    }]
  },
  aiAnalysis: {
    sentiment: {
      score: { type: Number, min: -1, max: 1 }, // -1 негативный, 1 позитивный
      label: {
        type: String,
        enum: ['very-negative', 'negative', 'neutral', 'positive', 'very-positive']
      }
    },
    topics: [{
      topic: String,
      confidence: Number,
      sentiment: Number
    }],
    language: String,
    authenticity: {
      score: { type: Number, min: 0, max: 1 }, // 0 подозрительный, 1 подлинный
      flags: [String] // возможные проблемы
    },
    keywords: [String],
    readabilityScore: Number
  },
  blockchain: {
    enabled: { type: Boolean, default: true },
    transactionHash: String, // Хэш транзакции в блокчейне
    blockNumber: Number,
    contractAddress: String,
    ipfsHash: String, // Для хранения контента в IPFS
    verified: { type: Boolean, default: false },
    verificationDate: Date,
    immutableProof: String // Криптографическое доказательство неизменности
  },
  verification: {
    verified: { type: Boolean, default: false },
    verifiedBy: {
      type: String,
      enum: ['system', 'manual', 'blockchain', 'community']
    },
    verificationDate: Date,
    verificationScore: { type: Number, min: 0, max: 100 },
    flags: [{
      type: {
        type: String,
        enum: ['fake', 'biased', 'inappropriate', 'spam', 'duplicate']
      },
      flaggedBy: mongoose.Schema.Types.ObjectId,
      flaggedAt: { type: Date, default: Date.now },
      reason: String,
      resolved: { type: Boolean, default: false }
    }]
  },
  response: {
    hasResponse: { type: Boolean, default: false },
    responseText: String,
    respondedAt: Date,
    respondedBy: mongoose.Schema.Types.ObjectId
  },
  helpfulness: {
    helpful: { type: Number, default: 0 },
    notHelpful: { type: Number, default: 0 },
    votes: [{
      userId: mongoose.Schema.Types.ObjectId,
      vote: { type: String, enum: ['helpful', 'not-helpful'] },
      votedAt: { type: Date, default: Date.now }
    }]
  },
  visibility: {
    status: {
      type: String,
      enum: ['published', 'pending', 'hidden', 'deleted'],
      default: 'pending'
    },
    publishedAt: Date,
    hiddenReason: String,
    moderatedBy: mongoose.Schema.Types.ObjectId,
    moderatedAt: Date
  },
  translation: {
    originalLanguage: String,
    translations: [{
      language: String,
      title: String,
      text: String,
      translatedBy: {
        type: String,
        enum: ['google', 'deepl', 'human'],
        default: 'google'
      },
      confidence: Number
    }]
  },
  metadata: {
    deviceInfo: String,
    ipAddress: String,
    userAgent: String,
    timeZone: String,
    writeTime: { type: Number }, // время написания в секундах
    editCount: { type: Number, default: 0 },
    lastEditedAt: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Индексы для оптимизации
reviewSchema.index({ propertyId: 1, 'visibility.status': 1, createdAt: -1 });
reviewSchema.index({ reviewerId: 1, createdAt: -1 });
reviewSchema.index({ bookingId: 1 });
reviewSchema.index({ 'ratings.overall': -1 });
reviewSchema.index({ 'blockchain.transactionHash': 1 });
reviewSchema.index({ 'aiAnalysis.sentiment.score': 1 });

// Виртуальные поля
reviewSchema.virtual('helpfulnessRatio').get(function() {
  const total = this.helpfulness.helpful + this.helpfulness.notHelpful;
  return total > 0 ? this.helpfulness.helpful / total : 0;
});

reviewSchema.virtual('averageRating').get(function() {
  const ratings = [
    this.ratings.cleanliness,
    this.ratings.accuracy,
    this.ratings.communication,
    this.ratings.location,
    this.ratings.checkIn,
    this.ratings.value
  ].filter(r => r !== undefined);
  
  return ratings.length > 0 ? ratings.reduce((a, b) => a + b) / ratings.length : this.ratings.overall;
});

reviewSchema.virtual('isRecent').get(function() {
  const daysSinceCreated = (Date.now() - this.createdAt) / (1000 * 60 * 60 * 24);
  return daysSinceCreated <= 30;
});

reviewSchema.virtual('trustScore').get(function() {
  let score = 50; // базовый счет
  
  // Факторы доверия
  if (this.verification.verified) score += 20;
  if (this.blockchain.verified) score += 15;
  if (this.aiAnalysis.authenticity.score > 0.8) score += 10;
  if (this.helpfulness.helpful > 5) score += 5;
  
  // Негативные факторы
  if (this.verification.flags.length > 0) score -= 15;
  if (this.aiAnalysis.authenticity.score < 0.5) score -= 20;
  
  return Math.max(0, Math.min(100, score));
});

// Middleware для анализа AI перед сохранением
reviewSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('content.text')) {
    // Здесь будет интеграция с AI сервисом для анализа
    await this.analyzeWithAI();
    
    // Если включен блокчейн, создаем запись
    if (this.blockchain.enabled && this.isNew) {
      await this.recordOnBlockchain();
    }
  }
  next();
});

// Методы
reviewSchema.methods.analyzeWithAI = async function() {
  // Имитация AI анализа (в реальном проекте будет вызов к TensorFlow.js или внешнему API)
  const text = this.content.text.toLowerCase();
  
  // Простой анализ тональности
  const positiveWords = ['отлично', 'замечательно', 'прекрасно', 'хорошо', 'рекомендую'];
  const negativeWords = ['плохо', 'ужасно', 'грязно', 'шумно', 'не рекомендую'];
  
  let positiveCount = 0;
  let negativeCount = 0;
  
  positiveWords.forEach(word => {
    if (text.includes(word)) positiveCount++;
  });
  
  negativeWords.forEach(word => {
    if (text.includes(word)) negativeCount++;
  });
  
  const sentimentScore = (positiveCount - negativeCount) / Math.max(1, positiveCount + negativeCount);
  
  this.aiAnalysis = {
    sentiment: {
      score: sentimentScore,
      label: sentimentScore > 0.5 ? 'positive' : sentimentScore < -0.5 ? 'negative' : 'neutral'
    },
    topics: [
      { topic: 'general', confidence: 0.8, sentiment: sentimentScore }
    ],
    language: 'ru',
    authenticity: {
      score: Math.random() * 0.4 + 0.6, // Имитация: 0.6-1.0
      flags: []
    },
    keywords: text.split(' ').slice(0, 10),
    readabilityScore: Math.random() * 40 + 60 // 60-100
  };
};

reviewSchema.methods.recordOnBlockchain = async function() {
  // Имитация записи в блокчейн
  this.blockchain.transactionHash = '0x' + Math.random().toString(16).substr(2, 64);
  this.blockchain.blockNumber = Math.floor(Math.random() * 1000000) + 18000000;
  this.blockchain.contractAddress = '0x' + Math.random().toString(16).substr(2, 40);
  this.blockchain.ipfsHash = 'Qm' + Math.random().toString(36).substr(2, 44);
  this.blockchain.verified = true;
  this.blockchain.verificationDate = new Date();
  
  // Создаем неизменяемое доказательство
  const crypto = require('crypto');
  const data = JSON.stringify({
    content: this.content.text,
    rating: this.ratings.overall,
    timestamp: this.createdAt
  });
  this.blockchain.immutableProof = crypto.createHash('sha256').update(data).digest('hex');
};

reviewSchema.methods.markHelpful = function(userId, helpful = true) {
  // Проверяем, голосовал ли уже пользователь
  const existingVote = this.helpfulness.votes.find(vote => 
    vote.userId.toString() === userId.toString()
  );
  
  if (existingVote) {
    // Обновляем существующий голос
    if (existingVote.vote === 'helpful') this.helpfulness.helpful--;
    else this.helpfulness.notHelpful--;
    
    existingVote.vote = helpful ? 'helpful' : 'not-helpful';
    existingVote.votedAt = new Date();
  } else {
    // Добавляем новый голос
    this.helpfulness.votes.push({
      userId,
      vote: helpful ? 'helpful' : 'not-helpful'
    });
  }
  
  if (helpful) this.helpfulness.helpful++;
  else this.helpfulness.notHelpful++;
};

reviewSchema.methods.flagAsInappropriate = function(userId, reason, type = 'inappropriate') {
  this.verification.flags.push({
    type,
    flaggedBy: userId,
    reason,
    flaggedAt: new Date()
  });
  
  // Если много жалоб, скрываем отзыв
  if (this.verification.flags.length >= 3) {
    this.visibility.status = 'hidden';
    this.visibility.hiddenReason = 'Multiple flags received';
  }
};

reviewSchema.methods.addResponse = function(responseText, responderId) {
  this.response = {
    hasResponse: true,
    responseText,
    respondedAt: new Date(),
    respondedBy: responderId
  };
};

reviewSchema.methods.verifyBlockchainIntegrity = async function() {
  if (!this.blockchain.immutableProof) return false;
  
  // Пересчитываем хэш и сравниваем
  const crypto = require('crypto');
  const data = JSON.stringify({
    content: this.content.text,
    rating: this.ratings.overall,
    timestamp: this.createdAt
  });
  const currentHash = crypto.createHash('sha256').update(data).digest('hex');
  
  return currentHash === this.blockchain.immutableProof;
};

module.exports = mongoose.model('Review', reviewSchema);
