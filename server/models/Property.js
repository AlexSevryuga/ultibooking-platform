const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const propertySchema = new mongoose.Schema({
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID хоста обязателен']
  },
  
  // Basic information
  title: {
    type: String,
    required: [true, 'Название объекта обязательно'],
    trim: true,
    minlength: [10, 'Название должно содержать минимум 10 символов'],
    maxlength: [100, 'Название не должно превышать 100 символов']
  },
  description: {
    type: String,
    required: [true, 'Описание обязательно'],
    minlength: [50, 'Описание должно содержать минимум 50 символов'],
    maxlength: [2000, 'Описание не должно превышать 2000 символов']
  },
  
  // Property type and category
  propertyType: {
    type: String,
    enum: ['hotel', 'apartment', 'house', 'hostel', 'resort', 'villa', 'cabin', 'guesthouse', 'bnb'],
    required: true
  },
  roomType: {
    type: String,
    enum: ['entire_place', 'private_room', 'shared_room', 'hotel_room'],
    required: true
  },
  
  // Location
  location: {
    address: {
      type: String,
      required: [true, 'Адрес обязателен']
    },
    city: {
      type: String,
      required: [true, 'Город обязателен']
    },
    region: {
      type: String,
      required: [true, 'Регион обязателен']
    },
    country: {
      type: String,
      required: [true, 'Страна обязательна']
    },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere'
      }
    },
    neighborhood: String,
    zipCode: String
  },
  
  // Capacity and rooms
  capacity: {
    guests: {
      type: Number,
      required: true,
      min: [1, 'Минимум 1 гость']
    },
    bedrooms: {
      type: Number,
      required: true,
      min: [0, 'Количество спален не может быть отрицательным']
    },
    beds: {
      type: Number,
      required: true,
      min: [1, 'Минимум 1 кровать']  
    },
    bathrooms: {
      type: Number,
      required: true,
      min: [1, 'Минимум 1 ванная комната']
    }
  },
  
  // Pricing
  pricing: {
    basePrice: {
      type: Number,
      required: [true, 'Базовая цена обязательна'],
      min: [0, 'Цена не может быть отрицательной']
    },
    currency: {
      type: String,
      enum: ['RUB', 'USD', 'EUR', 'GBP', 'BTC', 'ETH'],
      default: 'RUB'
    },
    cleaningFee: {
      type: Number,
      default: 0,
      min: [0, 'Плата за уборку не может быть отрицательной']
    },
    serviceFee: {
      type: Number,
      default: 0,
      min: [0, 'Сервисный сбор не может быть отрицательным']
    },
    weeklyDiscount: {
      type: Number,
      default: 0,
      min: [0, 'Скидка не может быть отрицательной'],
      max: [50, 'Скидка не может превышать 50%']
    },
    monthlyDiscount: {
      type: Number,
      default: 0,
      min: [0, 'Скидка не может быть отрицательной'],
      max: [50, 'Скидка не может превышать 50%']
    }
  },
  
  // Images and media
  images: [{
    url: {
      type: String,
      required: true
    },
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // VR and 3D content
  virtualTour: {
    enabled: {
      type: Boolean,
      default: false
    },
    vrUrl: String,
    panoramas: [{
      url: String,
      roomName: String,
      coordinates: {
        x: Number,
        y: Number,
        z: Number
      }
    }],
    threeDModel: String
  },
  
  // Amenities
  amenities: [{
    type: String,
    enum: [
      'wifi', 'tv', 'kitchen', 'washer', 'free_parking', 'paid_parking',
      'air_conditioning', 'heating', 'pool', 'hot_tub', 'gym', 'spa',
      'balcony', 'patio', 'bbq_grill', 'fire_pit', 'pool_table',
      'piano', 'fireplace', 'desk', 'safe', 'hair_dryer',
      'iron', 'hangers', 'laptop_friendly', 'breakfast',
      'indoor_fireplace', 'smoking_allowed', 'pets_allowed',
      'events_allowed', 'family_friendly', 'accessible',
      'elevator', 'doorman', 'security_cameras', 'smoke_detector',
      'carbon_monoxide_detector', 'first_aid_kit', 'fire_extinguisher',
      'lock_on_bedroom_door'
    ]
  }],
  
  // Eco-friendly features
  ecoFriendly: {
    isEcoFriendly: {
      type: Boolean,
      default: false
    },
    features: [{
      type: String,
      enum: [
        'solar_energy', 'wind_energy', 'energy_efficient_appliances',
        'water_saving', 'waste_recycling', 'organic_food',
        'local_sourcing', 'green_transportation', 'eco_cleaning',
        'biodegradable_amenities', 'carbon_neutral'
      ]
    }],
    certifications: [{
      name: String,
      issuedBy: String,
      validUntil: Date
    }]
  },
  
  // House rules
  houseRules: {
    checkIn: {
      from: {
        type: String,
        match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Неверный формат времени']
      },
      to: {
        type: String,
        match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Неверный формат времени']
      },
      instructions: String
    },
    checkOut: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Неверный формат времени']
    },
    smokingAllowed: {
      type: Boolean,
      default: false
    },
    petsAllowed: {
      type: Boolean,
      default: false
    },
    eventsAllowed: {
      type: Boolean,
      default: false
    },
    quietHours: {
      from: String,
      to: String
    },
    additionalRules: [String]
  },
  
  // Availability and booking settings
  availability: {
    instantBook: {
      type: Boolean,
      default: false
    },
    minimumStay: {
      type: Number,
      default: 1,
      min: [1, 'Минимальное пребывание 1 ночь']
    },
    maximumStay: {
      type: Number,
      default: 365
    },
    advanceNotice: {
      type: Number,
      default: 0, // hours
      min: [0, 'Предварительное уведомление не может быть отрицательным']
    },
    preparationTime: {
      type: Number,
      default: 1, // days between bookings
      min: [0, 'Время подготовки не может быть отрицательным']
    }
  },
  
  // Calendar and blocked dates
  blockedDates: [{
    from: {
      type: Date,
      required: true
    },
    to: {
      type: Date,
      required: true
    },
    reason: {
      type: String,
      enum: ['maintenance', 'personal_use', 'booked', 'other']
    },
    note: String
  }],
  
  // Status and verification
  status: {
    type: String,
    enum: ['draft', 'pending_review', 'active', 'inactive', 'suspended', 'deleted'],
    default: 'draft'
  },
  verified: {
    type: Boolean,
    default: false
  },
  verifiedAt: Date,
  
  // Statistics and performance
  stats: {
    views: {
      type: Number,
      default: 0
    },
    bookings: {
      type: Number,
      default: 0
    },
    revenue: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    responseRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    responseTime: {
      type: Number,
      default: 0 // in hours
    }
  },
  
  // AI and ML features
  aiFeatures: {
    aiGenerated: {
      type: Boolean,
      default: false
    },
    priceOptimized: {
      type: Boolean,
      default: false
    },
    autoDescriptionGenerated: {
      type: Boolean,
      default: false
    },
    recommendationScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  
  // Crypto payment settings
  acceptsCrypto: {
    type: Boolean,
    default: false
  },
  supportedCryptoCurrencies: [{
    type: String,
    enum: ['BTC', 'ETH', 'USDT', 'BNB', 'LTC', 'MATIC']
  }],
  
  // Contact and host information
  hostInfo: {
    languages: [String],
    responseRate: Number,
    isSuperhost: {
      type: Boolean,
      default: false
    },
    joinedDate: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for primary image
propertySchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images[0] ? this.images[0].url : null);
});

// Virtual for full address
propertySchema.virtual('fullAddress').get(function() {
  return `${this.location.address}, ${this.location.city}, ${this.location.region}, ${this.location.country}`;
});

// Virtual for price per night (base + fees)
propertySchema.virtual('pricePerNight').get(function() {
  return this.pricing.basePrice + (this.pricing.serviceFee || 0);
});

// Indexes for search and performance
propertySchema.index({ 'location.coordinates': '2dsphere' });
propertySchema.index({ 'location.city': 1, 'location.country': 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ 'pricing.basePrice': 1 });
propertySchema.index({ 'stats.averageRating': -1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({ verified: 1 });
propertySchema.index({ 'ecoFriendly.isEcoFriendly': 1 });

// Text search index
propertySchema.index({
  title: 'text',
  description: 'text',
  'location.address': 'text',
  'location.city': 'text',
  'location.neighborhood': 'text'
});

// Compound indexes for common queries
propertySchema.index({ 
  status: 1, 
  'location.city': 1, 
  'pricing.basePrice': 1 
});

propertySchema.index({ 
  propertyType: 1, 
  'capacity.guests': 1, 
  'pricing.basePrice': 1 
});

// Pre-save middleware
propertySchema.pre('save', function(next) {
  // Ensure only one primary image
  const primaryImages = this.images.filter(img => img.isPrimary);
  if (primaryImages.length > 1) {
    this.images.forEach((img, index) => {
      img.isPrimary = index === 0;
    });
  } else if (primaryImages.length === 0 && this.images.length > 0) {
    this.images[0].isPrimary = true;
  }
  
  next();
});

// Instance methods
propertySchema.methods.isAvailable = function(checkIn, checkOut) {
  return !this.blockedDates.some(blocked => {
    return (new Date(checkIn) <= blocked.to && new Date(checkOut) >= blocked.from);
  });
};

propertySchema.methods.calculatePrice = function(nights, checkIn) {
  let price = this.pricing.basePrice * nights;
  
  // Apply weekly discount (7+ nights)
  if (nights >= 7 && this.pricing.weeklyDiscount > 0) {
    price *= (1 - this.pricing.weeklyDiscount / 100);
  }
  
  // Apply monthly discount (28+ nights)  
  if (nights >= 28 && this.pricing.monthlyDiscount > 0) {
    price *= (1 - this.pricing.monthlyDiscount / 100);
  }
  
  return {
    basePrice: this.pricing.basePrice * nights,
    discountedPrice: price,
    cleaningFee: this.pricing.cleaningFee,
    serviceFee: this.pricing.serviceFee,
    totalPrice: price + this.pricing.cleaningFee + this.pricing.serviceFee
  };
};

// Static methods
propertySchema.statics.findNearby = function(coordinates, maxDistance = 5000) {
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    },
    status: 'active'
  });
};

propertySchema.statics.searchProperties = function(searchParams) {
  const {
    city,
    checkIn,
    checkOut,
    guests,
    minPrice,
    maxPrice,
    propertyType,
    amenities,
    isEcoFriendly
  } = searchParams;

  let query = { status: 'active' };

  if (city) {
    query['location.city'] = new RegExp(city, 'i');
  }

  if (guests) {
    query['capacity.guests'] = { $gte: guests };
  }

  if (minPrice || maxPrice) {
    query['pricing.basePrice'] = {};
    if (minPrice) query['pricing.basePrice'].$gte = minPrice;
    if (maxPrice) query['pricing.basePrice'].$lte = maxPrice;
  }

  if (propertyType) {
    query.propertyType = propertyType;
  }

  if (amenities && amenities.length > 0) {
    query.amenities = { $in: amenities };
  }

  if (isEcoFriendly) {
    query['ecoFriendly.isEcoFriendly'] = true;
  }

  return this.find(query);
};

// Add pagination plugin
propertySchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Property', propertySchema);