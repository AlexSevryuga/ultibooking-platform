const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID пользователя обязателен']
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: [true, 'ID объекта недвижимости обязателен']
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID хоста обязателен']
  },
  
  // Booking dates
  checkIn: {
    type: Date,
    required: [true, 'Дата заезда обязательна']
  },
  checkOut: {
    type: Date,
    required: [true, 'Дата выезда обязательна'],
    validate: {
      validator: function(value) {
        return value > this.checkIn;
      },
      message: 'Дата выезда должна быть после даты заезда'
    }
  },
  
  // Booking details
  guests: {
    adults: {
      type: Number,
      required: true,
      min: [1, 'Минимум 1 взрослый']
    },
    children: {
      type: Number,
      default: 0,
      min: [0, 'Количество детей не может быть отрицательным']
    },
    infants: {
      type: Number,
      default: 0,
      min: [0, 'Количество младенцев не может быть отрицательным']
    }
  },
  
  // Pricing
  nights: {
    type: Number,
    required: true,
    min: [1, 'Минимум 1 ночь']
  },
  pricePerNight: {
    type: Number,
    required: true,
    min: [0, 'Цена за ночь не может быть отрицательной']
  },
  serviceFee: {
    type: Number,
    default: 0,
    min: [0, 'Сервисный сбор не может быть отрицательным']
  },
  taxes: {
    type: Number,
    default: 0,
    min: [0, 'Налоги не могут быть отрицательными']
  },
  totalAmount: {
    type: Number,
    required: true,
    min: [0, 'Общая сумма не может быть отрицательной']
  },
  
  // Payment information
  paymentMethod: {
    type: String,
    enum: ['card', 'crypto', 'paypal', 'bank_transfer'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentId: {
    type: String // Stripe payment intent ID or crypto transaction hash
  },
  
  // Crypto payment details
  cryptoPayment: {
    currency: {
      type: String,
      enum: ['BTC', 'ETH', 'USDT', 'BNB', 'LTC', 'MATIC']
    },
    walletAddress: String,
    transactionHash: String,
    amount: Number,
    exchangeRate: Number, // Rate at time of payment
    networkFee: Number
  },
  
  // Booking status
  status: {
    type: String,
    enum: [
      'pending',           // Awaiting host confirmation
      'pending_payment',   // Awaiting payment
      'confirmed',         // Confirmed and paid
      'cancelled',         // Cancelled by user or host
      'completed',         // Stay completed
      'refunded'          // Payment refunded
    ],
    default: 'pending'
  },
  
  // Special requests and notes
  specialRequests: {
    type: String,
    maxlength: [1000, 'Особые пожелания не должны превышать 1000 символов']
  },
  hostNotes: {
    type: String,
    maxlength: [1000, 'Заметки хоста не должны превышать 1000 символов']
  },
  
  // Contact information
  guestContact: {
    phone: {
      type: String,
      match: [/^\+?[1-9]\d{10,14}$/, 'Некорректный номер телефона']
    },
    email: {
      type: String,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Некорректный email']
    }
  },
  
  // Timestamps for booking lifecycle
  confirmedAt: Date,
  cancelledAt: Date,
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellationReason: String,
  
  // Check-in/out tracking
  checkedInAt: Date,
  checkedOutAt: Date,
  
  // Review tracking
  guestReviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  },
  hostReviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review'
  },
  
  // AI features
  aiRecommended: {
    type: Boolean,
    default: false
  },
  priceOptimized: {
    type: Boolean,
    default: false
  },
  
  // Metadata
  source: {
    type: String,
    enum: ['web', 'mobile', 'api'],
    default: 'web'
  },
  deviceInfo: {
    type: String
  },
  ipAddress: {
    type: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total guests count
bookingSchema.virtual('totalGuests').get(function() {
  return this.guests.adults + this.guests.children + this.guests.infants;
});

// Virtual for booking duration in days
bookingSchema.virtual('duration').get(function() {
  if (this.checkIn && this.checkOut) {
    return Math.ceil((this.checkOut - this.checkIn) / (1000 * 60 * 60 * 24));
  }
  return 0;
});

// Virtual for booking window (how far in advance was booking made)
bookingSchema.virtual('bookingWindow').get(function() {
  if (this.createdAt && this.checkIn) {
    return Math.ceil((this.checkIn - this.createdAt) / (1000 * 60 * 60 * 24));
  }
  return 0;
});

// Indexes for performance
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ hostId: 1, createdAt: -1 });
bookingSchema.index({ propertyId: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });
bookingSchema.index({ checkIn: 1, checkOut: 1 });
bookingSchema.index({ createdAt: -1 });

// Compound index for availability checking
bookingSchema.index({ 
  propertyId: 1, 
  status: 1, 
  checkIn: 1, 
  checkOut: 1 
});

// Pre-save middleware to calculate derived fields
bookingSchema.pre('save', function(next) {
  if (this.isModified('checkIn') || this.isModified('checkOut')) {
    if (this.checkIn && this.checkOut) {
      this.nights = Math.ceil((this.checkOut - this.checkIn) / (1000 * 60 * 60 * 24));
    }
  }
  
  // Update total amount if components changed
  if (this.isModified('pricePerNight') || this.isModified('nights') || 
      this.isModified('serviceFee') || this.isModified('taxes')) {
    const subtotal = this.pricePerNight * this.nights;
    this.totalAmount = subtotal + (this.serviceFee || 0) + (this.taxes || 0);
  }
  
  next();
});

// Instance method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  return ['pending', 'confirmed', 'pending_payment'].includes(this.status);
};

// Instance method to check if booking is active
bookingSchema.methods.isActive = function() {
  const now = new Date();
  return this.status === 'confirmed' && 
         this.checkIn <= now && 
         this.checkOut > now;
};

// Instance method to check if booking is upcoming
bookingSchema.methods.isUpcoming = function() {
  const now = new Date();
  return this.status === 'confirmed' && this.checkIn > now;
};

// Instance method to check if booking is past
bookingSchema.methods.isPast = function() {
  const now = new Date();
  return this.checkOut < now;
};

// Static method to find overlapping bookings
bookingSchema.statics.findOverlapping = function(propertyId, checkIn, checkOut, excludeId) {
  const query = {
    propertyId,
    status: { $in: ['confirmed', 'pending'] },
    $or: [
      {
        checkIn: { $lte: new Date(checkOut) },
        checkOut: { $gte: new Date(checkIn) }
      }
    ]
  };
  
  if (excludeId) {
    query._id = { $ne: excludeId };
  }
  
  return this.find(query);
};

// Static method to get booking statistics
bookingSchema.statics.getStats = function(userId, userType = 'guest') {
  const matchStage = userType === 'host' ? { hostId: userId } : { userId };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        cancelledBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
        averageBookingValue: { $avg: '$totalAmount' },
        averageNights: { $avg: '$nights' }
      }
    }
  ]);
};

// Add pagination plugin
bookingSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Booking', bookingSchema);