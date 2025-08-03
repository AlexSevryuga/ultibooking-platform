const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/config');

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'Имя обязательно'],
    trim: true,
    minlength: [2, 'Имя должно содержать минимум 2 символа'],
    maxlength: [50, 'Имя не должно превышать 50 символов']
  },
  lastName: {
    type: String,
    required: [true, 'Фамилия обязательна'],
    trim: true,
    minlength: [2, 'Фамилия должна содержать минимум 2 символа'],
    maxlength: [50, 'Фамилия не должна превышать 50 символов']
  },
  email: {
    type: String,
    required: [true, 'Email обязателен'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Пожалуйста, введите корректный email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Пароль обязателен'],
    minlength: [6, 'Пароль должен содержать минимум 6 символов'],
    select: false // По умолчанию не включать в запросы
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[1-9]\d{10,14}$/, 'Пожалуйста, введите корректный номер телефона']
  },
  avatar: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ['user', 'host', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  phoneVerified: {
    type: Boolean,
    default: false
  },
  
  // Profile information
  profile: {
    bio: {
      type: String,
      maxlength: [500, 'Биография не должна превышать 500 символов']
    },
    dateOfBirth: {
      type: Date
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say']
    },
    languages: [{
      type: String,
      enum: ['ru', 'en', 'es', 'fr', 'de', 'it', 'zh', 'ja', 'ko', 'other']
    }],
    country: {
      type: String,
      maxlength: [100, 'Страна не должна превышать 100 символов']
    },
    city: {
      type: String,
      maxlength: [100, 'Город не должен превышать 100 символов']
    },
    address: {
      type: String,
      maxlength: [200, 'Адрес не должен превышать 200 символов']
    }
  },

  // Preferences for AI recommendations
  preferences: {
    priceRange: {
      min: {
        type: Number,
        min: 0
      },
      max: {
        type: Number,
        min: 0
      }
    },
    propertyTypes: [{
      type: String,
      enum: ['hotel', 'apartment', 'house', 'hostel', 'resort', 'villa', 'cabin', 'other']
    }],
    amenities: [{
      type: String,
      enum: ['wifi', 'parking', 'pool', 'gym', 'spa', 'restaurant', 'bar', 'pet_friendly', 'eco_friendly', 'other']
    }],
    locations: [{
      type: String,
      maxlength: [100, 'Локация не должна превышать 100 символов']
    }],
    travelStyle: {
      type: String,
      enum: ['budget', 'mid_range', 'luxury', 'eco', 'business', 'family', 'romantic', 'adventure']
    }
  },

  // Crypto wallet addresses
  cryptoWallets: {
    ethereum: {
      type: String,
      match: [/^0x[a-fA-F0-9]{40}$/, 'Некорректный Ethereum адрес']
    },
    bitcoin: {
      type: String,
      match: [/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/, 'Некорректный Bitcoin адрес']
    },
    polygon: {
      type: String,
      match: [/^0x[a-fA-F0-9]{40}$/, 'Некорректный Polygon адрес']
    },
    bnb: {
      type: String,
      match: [/^0x[a-fA-F0-9]{40}$/, 'Некорректный BNB адрес']
    }
  },

  // Bookings statistics
  stats: {
    totalBookings: {
      type: Number,
      default: 0
    },
    totalSpent: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewsCount: {
      type: Number,
      default: 0
    }
  },

  // Verification tokens
  emailVerificationToken: String,
  emailVerificationExpire: Date,
  resetPasswordToken: String,
  resetPasswordExpire: Date,

  // Login tracking
  lastLogin: {
    type: Date,
    default: Date.now
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,

  // Device tracking for security
  devices: [{
    deviceId: String,
    deviceType: String,
    os: String,
    browser: String,
    ip: String,
    lastAccess: {
      type: Date,
      default: Date.now
    }
  }],

  // Notification settings
  notificationSettings: {
    email: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: false
    },
    push: {
      type: Boolean,
      default: true
    },
    inApp: {
      type: Boolean,
      default: true
    },
    categories: {
      booking: {
        type: Boolean,
        default: true
      },
      payment: {
        type: Boolean,
        default: true
      },
      communication: {
        type: Boolean,
        default: true
      },
      system: {
        type: Boolean,
        default: true
      },
      marketing: {
        type: Boolean,
        default: false
      },
      security: {
        type: Boolean,
        default: true
      },
      ai: {
        type: Boolean,
        default: true
      }
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for profile completion percentage
userSchema.virtual('profileCompletion').get(function() {
  let completion = 0;
  const fields = [
    'firstName', 'lastName', 'email', 'phone', 'avatar',
    'profile.bio', 'profile.dateOfBirth', 'profile.country', 'profile.city'
  ];

  fields.forEach(field => {
    if (this.get(field)) completion += 10;
  });

  return Math.min(completion, 100);
});

// Index for search optimization
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'profile.country': 1, 'profile.city': 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(config.security.bcryptRounds);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to generate JWT token
userSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { 
      userId: this._id,
      email: this.email,
      role: this.role
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

// Method to generate refresh token
userSchema.methods.generateRefreshToken = function() {
  return jwt.sign(
    { userId: this._id },
    config.jwt.refreshSecret,
    { expiresIn: '30d' }
  );
};

// Method to check if account is locked
userSchema.methods.isLocked = function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

// Method to increment login attempts
userSchema.methods.incLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: {
        lockUntil: 1
      },
      $set: {
        loginAttempts: 1
      }
    });
  }

  const updates = { $inc: { loginAttempts: 1 } };

  // Lock account after 5 failed attempts for 2 hours
  if (this.loginAttempts + 1 >= 5 && !this.isLocked()) {
    updates.$set = {
      lockUntil: Date.now() + 2 * 60 * 60 * 1000 // 2 hours
    };
  }

  return this.updateOne(updates);
};

// Method to reset login attempts
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: {
      loginAttempts: 1,
      lockUntil: 1
    }
  });
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method to find active users
userSchema.statics.findActive = function() {
  return this.find({ isActive: true, isBlocked: false });
};

module.exports = mongoose.model('User', userSchema);