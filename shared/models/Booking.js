const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingNumber: {
    type: String,
    unique: true,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  guest: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    specialRequests: String
  },
  dates: {
    checkIn: {
      type: Date,
      required: true
    },
    checkOut: {
      type: Date,
      required: true
    },
    bookedAt: {
      type: Date,
      default: Date.now
    }
  },
  occupancy: {
    adults: {
      type: Number,
      required: true,
      min: 1
    },
    children: {
      type: Number,
      default: 0,
      min: 0
    },
    infants: {
      type: Number,
      default: 0,
      min: 0
    },
    pets: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  pricing: {
    baseAmount: {
      type: Number,
      required: true
    },
    nights: {
      type: Number,
      required: true
    },
    pricePerNight: {
      type: Number,
      required: true
    },
    cleaningFee: {
      type: Number,
      default: 0
    },
    serviceFee: {
      type: Number,
      default: 0
    },
    taxes: {
      type: Number,
      default: 0
    },
    loyaltyDiscount: {
      type: Number,
      default: 0
    },
    promoDiscount: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      required: true,
      enum: ['RUB', 'USD', 'EUR', 'GBP']
    }
  },
  payment: {
    paymentMethod: {
      type: String,
      enum: ['card', 'paypal', 'bank-transfer', 'crypto'],
      required: true
    },
    paymentIntentId: String, // Stripe Payment Intent ID
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    paidAmount: {
      type: Number,
      default: 0
    },
    paidAt: Date,
    refundAmount: {
      type: Number,
      default: 0
    },
    refundedAt: Date,
    transactionHistory: [{
      type: {
        type: String,
        enum: ['payment', 'refund', 'partial-refund', 'chargeback']
      },
      amount: Number,
      status: String,
      transactionId: String,
      processedAt: { type: Date, default: Date.now },
      description: String
    }]
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled', 'expired'],
    default: 'pending'
  },
  cancellation: {
    cancelledBy: {
      type: String,
      enum: ['guest', 'host', 'admin']
    },
    cancelledAt: Date,
    reason: String,
    refundAmount: Number,
    policy: {
      type: String,
      enum: ['flexible', 'moderate', 'strict', 'super-strict']
    }
  },
  checkInOut: {
    actualCheckIn: Date,
    actualCheckOut: Date,
    checkInCode: String, // Код для самостоятельного заселения
    instructions: String
  },
  communication: [{
    from: {
      type: String,
      enum: ['guest', 'host', 'system']
    },
    message: String,
    timestamp: { type: Date, default: Date.now },
    read: { type: Boolean, default: false },
    automated: { type: Boolean, default: false }
  }],
  reviews: {
    guestReview: {
      submitted: { type: Boolean, default: false },
      submittedAt: Date,
      reviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' }
    },
    hostReview: {
      submitted: { type: Boolean, default: false },
      submittedAt: Date,
      reviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' }
    }
  },
  sustainability: {
    carbonOffset: {
      purchased: { type: Boolean, default: false },
      amount: Number, // кг CO2
      cost: Number,
      certificateId: String
    },
    ecoChoices: [{
      type: String,
      enum: ['no-towel-change', 'no-room-cleaning', 'public-transport', 'bike-rental']
    }]
  },
  specialServices: [{
    service: String,
    provider: String,
    cost: Number,
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'completed', 'cancelled'],
      default: 'requested'
    }
  }],
  metadata: {
    source: {
      type: String,
      enum: ['web', 'mobile', 'api', 'admin'],
      default: 'web'
    },
    device: String,
    userAgent: String,
    ipAddress: String,
    referrer: String,
    utm: {
      source: String,
      medium: String,
      campaign: String
    }
  },
  timeline: [{
    event: String,
    timestamp: { type: Date, default: Date.now },
    details: mongoose.Schema.Types.Mixed,
    automated: { type: Boolean, default: false }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Индексы для оптимизации
bookingSchema.index({ bookingNumber: 1 });
bookingSchema.index({ userId: 1, 'dates.checkIn': -1 });
bookingSchema.index({ propertyId: 1, 'dates.checkIn': 1 });
bookingSchema.index({ hostId: 1, status: 1 });
bookingSchema.index({ 'dates.checkIn': 1, 'dates.checkOut': 1 });
bookingSchema.index({ status: 1, createdAt: -1 });

// Виртуальные поля
bookingSchema.virtual('totalNights').get(function() {
  const checkIn = new Date(this.dates.checkIn);
  const checkOut = new Date(this.dates.checkOut);
  return Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
});

bookingSchema.virtual('totalGuests').get(function() {
  return this.occupancy.adults + this.occupancy.children + this.occupancy.infants;
});

bookingSchema.virtual('isActive').get(function() {
  const now = new Date();
  const checkIn = new Date(this.dates.checkIn);
  const checkOut = new Date(this.dates.checkOut);
  
  return now >= checkIn && now <= checkOut && this.status === 'confirmed';
});

bookingSchema.virtual('canCancel').get(function() {
  const now = new Date();
  const checkIn = new Date(this.dates.checkIn);
  const hoursUntilCheckIn = (checkIn - now) / (1000 * 60 * 60);
  
  return hoursUntilCheckIn > 24 && ['pending', 'confirmed'].includes(this.status);
});

// Middleware для генерации номера бронирования
bookingSchema.pre('save', function(next) {
  if (!this.bookingNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    
    this.bookingNumber = `UB${year}${month}${day}${random}`;
  }
  next();
});

// Методы
bookingSchema.methods.calculateRefund = function() {
  const now = new Date();
  const checkIn = new Date(this.dates.checkIn);
  const hoursUntilCheckIn = (checkIn - now) / (1000 * 60 * 60);
  
  let refundPercentage = 0;
  
  switch (this.cancellation.policy) {
    case 'flexible':
      refundPercentage = hoursUntilCheckIn > 24 ? 100 : 0;
      break;
    case 'moderate':
      if (hoursUntilCheckIn > 120) refundPercentage = 100;
      else if (hoursUntilCheckIn > 24) refundPercentage = 50;
      else refundPercentage = 0;
      break;
    case 'strict':
      if (hoursUntilCheckIn > 168) refundPercentage = 100;
      else if (hoursUntilCheckIn > 48) refundPercentage = 50;
      else refundPercentage = 0;
      break;
    case 'super-strict':
      refundPercentage = hoursUntilCheckIn > 336 ? 100 : 0;
      break;
  }
  
  return (this.pricing.totalAmount * refundPercentage) / 100;
};

bookingSchema.methods.addTimelineEvent = function(event, details = {}, automated = false) {
  this.timeline.push({
    event,
    details,
    automated,
    timestamp: new Date()
  });
};

bookingSchema.methods.canCheckIn = function() {
  const now = new Date();
  const checkIn = new Date(this.dates.checkIn);
  const hoursUntilCheckIn = (checkIn - now) / (1000 * 60 * 60);
  
  return hoursUntilCheckIn <= 4 && hoursUntilCheckIn >= -2 && this.status === 'confirmed';
};

bookingSchema.methods.calculateSustainabilityImpact = function() {
  let impact = {
    carbonSaved: 0,
    ecoScore: 0
  };
  
  this.sustainability.ecoChoices.forEach(choice => {
    switch (choice) {
      case 'no-towel-change':
        impact.carbonSaved += 0.5 * this.totalNights;
        impact.ecoScore += 5;
        break;
      case 'no-room-cleaning':
        impact.carbonSaved += 1.2 * this.totalNights;
        impact.ecoScore += 10;
        break;
      case 'public-transport':
        impact.carbonSaved += 2.5;
        impact.ecoScore += 15;
        break;
      case 'bike-rental':
        impact.carbonSaved += 1.8;
        impact.ecoScore += 12;
        break;
    }
  });
  
  return impact;
};

module.exports = mongoose.model('Booking', bookingSchema);
