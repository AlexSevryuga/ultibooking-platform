const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  type: {
    type: String,
    required: true,
    enum: ['hotel', 'apartment', 'villa', 'hostel', 'guesthouse', 'resort', 'eco-lodge']
  },
  category: {
    type: String,
    required: true,
    enum: ['budget', 'mid-range', 'luxury', 'eco-friendly', 'business']
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    address: {
      street: String,
      city: { type: String, required: true },
      state: String,
      country: { type: String, required: true },
      zipCode: String,
      fullAddress: String
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    },
    nearbyAttractions: [{
      name: String,
      distance: Number, // в километрах
      type: {
        type: String,
        enum: ['restaurant', 'museum', 'beach', 'mountain', 'shopping', 'transport']
      }
    }]
  },
  pricing: {
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      enum: ['RUB', 'USD', 'EUR', 'GBP'],
      default: 'RUB'
    },
    pricePerNight: Number,
    cleaningFee: { type: Number, default: 0 },
    serviceFee: { type: Number, default: 0 },
    taxes: { type: Number, default: 0 },
    seasonalPricing: [{
      season: String,
      startDate: Date,
      endDate: Date,
      multiplier: Number // например, 1.2 для увеличения на 20%
    }],
    dynamicPricing: {
      enabled: { type: Boolean, default: false },
      algorithm: {
        type: String,
        enum: ['demand-based', 'competition-based', 'ai-optimized'],
        default: 'demand-based'
      }
    }
  },
  availability: {
    calendar: [{
      date: Date,
      available: Boolean,
      price: Number,
      minStay: { type: Number, default: 1 },
      maxStay: { type: Number, default: 30 }
    }],
    instantBook: { type: Boolean, default: false },
    advanceNotice: { type: Number, default: 1 }, // дни
    bookingWindow: { type: Number, default: 365 } // дни вперед
  },
  amenities: {
    basic: [{
      type: String,
      enum: ['wifi', 'parking', 'kitchen', 'washer', 'dryer', 'ac', 'heating', 'workspace']
    }],
    safety: [{
      type: String,
      enum: ['smoke-detector', 'carbon-monoxide', 'first-aid', 'fire-extinguisher', 'security-cameras']
    }],
    accessibility: [{
      type: String,
      enum: ['step-free-access', 'wide-doorways', 'accessible-bathroom', 'elevator']
    }],
    luxury: [{
      type: String,
      enum: ['pool', 'hot-tub', 'gym', 'spa', 'concierge', 'room-service', 'valet-parking']
    }]
  },
  media: {
    photos: [{
      url: String,
      caption: String,
      isMain: { type: Boolean, default: false },
      order: Number
    }],
    virtualTour: {
      enabled: { type: Boolean, default: false },
      vrUrl: String, // Ссылка на VR тур
      threejsModel: String, // Путь к 3D модели
      panoramaImages: [String], // 360° фотографии
      floorPlan: String // План этажа
    },
    videos: [{
      url: String,
      type: { type: String, enum: ['tour', 'drone', 'amenities'] },
      duration: Number
    }]
  },
  sustainability: {
    ecoRating: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    certifications: [{
      name: String,
      issuedBy: String,
      validUntil: Date,
      certificateUrl: String
    }],
    greenFeatures: [{
      type: String,
      enum: ['solar-power', 'rainwater-harvesting', 'organic-food', 'recycling-program', 
             'energy-efficient', 'locally-sourced', 'carbon-neutral', 'green-transportation']
    }],
    carbonFootprint: {
      type: Number,
      default: 0 // кг CO2 на ночь
    },
    localImpact: {
      employeeSource: {
        type: String,
        enum: ['local', 'regional', 'international']
      },
      localSuppliers: { type: Number, min: 0, max: 100 }, // процент местных поставщиков
      communityProjects: [String]
    }
  },
  rooms: [{
    name: String,
    type: { type: String, enum: ['bedroom', 'bathroom', 'living-room', 'kitchen', 'balcony'] },
    size: Number, // квадратные метры
    capacity: Number, // количество человек
    beds: [{
      type: { type: String, enum: ['single', 'double', 'queen', 'king', 'sofa-bed'] },
      count: Number
    }],
    amenities: [String],
    photos: [String]
  }],
  policies: {
    checkIn: {
      from: String, // "14:00"
      to: String,   // "22:00"
      selfCheckIn: Boolean
    },
    checkOut: {
      until: String // "11:00"
    },
    cancellation: {
      type: String,
      enum: ['flexible', 'moderate', 'strict', 'super-strict'],
      default: 'moderate'
    },
    houseRules: [String],
    petPolicy: {
      allowed: { type: Boolean, default: false },
      fee: Number,
      restrictions: String
    },
    smokingPolicy: {
      type: String,
      enum: ['no-smoking', 'designated-areas', 'allowed'],
      default: 'no-smoking'
    }
  },
  reviews: {
    count: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    ratings: {
      cleanliness: { type: Number, default: 0 },
      accuracy: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      location: { type: Number, default: 0 },
      checkIn: { type: Number, default: 0 },
      value: { type: Number, default: 0 },
      sustainability: { type: Number, default: 0 }
    }
  },
  bookingStats: {
    totalBookings: { type: Number, default: 0 },
    occupancyRate: { type: Number, default: 0 }, // процент заполненности
    averageStayLength: { type: Number, default: 0 },
    repeatGuests: { type: Number, default: 0 },
    revenue: {
      total: { type: Number, default: 0 },
      monthly: { type: Number, default: 0 },
      yearly: { type: Number, default: 0 }
    }
  },
  aiData: {
    popularityScore: { type: Number, default: 0, min: 0, max: 100 },
    trendingScore: { type: Number, default: 0 },
    recommendationTags: [String],
    seasonalDemand: [{
      month: Number,
      demandLevel: { type: String, enum: ['low', 'medium', 'high', 'peak'] }
    }],
    competitorAnalysis: {
      averagePrice: Number,
      positionRank: Number,
      lastUpdated: Date
    }
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'active', 'paused', 'suspended'],
    default: 'draft'
  },
  featured: {
    type: Boolean,
    default: false
  },
  instantBookable: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Геопространственный индекс для поиска по местоположению
propertySchema.index({ 'location.coordinates': '2dsphere' });

// Индексы для оптимизации поиска
propertySchema.index({ type: 1, 'location.address.city': 1 });
propertySchema.index({ 'pricing.basePrice': 1 });
propertySchema.index({ 'reviews.averageRating': -1 });
propertySchema.index({ 'sustainability.ecoRating': -1 });
propertySchema.index({ status: 1, featured: -1 });
propertySchema.index({ createdAt: -1 });

// Виртуальные поля
propertySchema.virtual('bookings', {
  ref: 'Booking',
  localField: '_id',
  foreignField: 'propertyId'
});

propertySchema.virtual('propertyReviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'propertyId'
});

// Методы
propertySchema.methods.calculateTotalPrice = function(nights, guests) {
  let total = this.pricing.basePrice * nights;
  total += this.pricing.cleaningFee;
  total += this.pricing.serviceFee;
  total += (total * this.pricing.taxes / 100);
  
  return total;
};

propertySchema.methods.updateReviewStats = function(newRating) {
  const totalRatings = this.reviews.count * this.reviews.averageRating;
  this.reviews.count += 1;
  this.reviews.averageRating = (totalRatings + newRating) / this.reviews.count;
};

propertySchema.methods.isAvailable = function(checkIn, checkOut) {
  // Простая проверка доступности (в реальном проекте будет сложнее)
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  
  return this.availability.calendar.some(slot => {
    const slotDate = new Date(slot.date);
    return slotDate >= checkInDate && slotDate < checkOutDate && slot.available;
  });
};

propertySchema.methods.getSustainabilityScore = function() {
  let score = this.sustainability.ecoRating;
  
  // Бонусы за сертификации
  score += this.sustainability.certifications.length * 5;
  
  // Бонусы за зеленые технологии
  score += this.sustainability.greenFeatures.length * 2;
  
  return Math.min(100, score);
};

module.exports = mongoose.model('Property', propertySchema);
