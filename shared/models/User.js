const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Неверный формат email']
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: false
  },
  avatar: {
    type: String,
    default: null
  },
  dateOfBirth: {
    type: Date,
    required: false
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: false
  },
  preferences: {
    language: {
      type: String,
      default: 'ru',
      enum: ['ru', 'en', 'de', 'fr', 'es', 'it']
    },
    currency: {
      type: String,
      default: 'RUB',
      enum: ['RUB', 'USD', 'EUR', 'GBP']
    },
    sustainability: {
      type: Boolean,
      default: false
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    }
  },
  travelProfile: {
    frequentDestinations: [String],
    accommodationPreferences: [{
      type: String,
      enum: ['hotel', 'apartment', 'hostel', 'villa', 'eco-lodge']
    }],
    budgetRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 10000 }
    },
    travelStyle: {
      type: String,
      enum: ['budget', 'mid-range', 'luxury', 'eco-friendly', 'business'],
      default: 'mid-range'
    }
  },
  aiProfile: {
    searchHistory: [{
      query: String,
      destination: String,
      checkIn: Date,
      checkOut: Date,
      guests: Number,
      timestamp: { type: Date, default: Date.now }
    }],
    recommendations: [{
      propertyId: mongoose.Schema.Types.ObjectId,
      score: Number,
      reason: String,
      timestamp: { type: Date, default: Date.now }
    }],
    behaviorScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  loyaltyProgram: {
    tier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze'
    },
    points: {
      type: Number,
      default: 0
    },
    totalBookings: {
      type: Number,
      default: 0
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isHost: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['user', 'host', 'admin'],
    default: 'user'
  },
  status: {
    type: String,
    enum: ['active', 'suspended', 'banned'],
    default: 'active'
  },
  gdprConsent: {
    accepted: { type: Boolean, default: false },
    acceptedAt: Date,
    dataProcessing: { type: Boolean, default: false },
    marketing: { type: Boolean, default: false }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Виртуальные поля
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.virtual('bookings', {
  ref: 'Booking',
  localField: '_id',
  foreignField: 'userId'
});

// Индексы для оптимизации
userSchema.index({ email: 1 });
userSchema.index({ 'travelProfile.frequentDestinations': 1 });
userSchema.index({ 'loyaltyProgram.tier': 1 });
userSchema.index({ createdAt: -1 });

// Хэширование пароля перед сохранением
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Метод для проверки пароля
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Метод для обновления AI профиля
userSchema.methods.updateAIProfile = function(searchData) {
  this.aiProfile.searchHistory.push(searchData);
  
  // Ограничиваем историю поиска до последних 100 записей
  if (this.aiProfile.searchHistory.length > 100) {
    this.aiProfile.searchHistory = this.aiProfile.searchHistory.slice(-100);
  }
  
  // Обновляем behavioral score на основе активности
  this.aiProfile.behaviorScore = Math.min(100, this.aiProfile.behaviorScore + 1);
};

// Метод для расчета скидки по программе лояльности
userSchema.methods.getLoyaltyDiscount = function() {
  const discounts = {
    bronze: 0,
    silver: 5,
    gold: 10,
    platinum: 15
  };
  return discounts[this.loyaltyProgram.tier] || 0;
};

module.exports = mongoose.model('User', userSchema);
