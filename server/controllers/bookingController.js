const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

// Create new booking
const createBooking = asyncHandler(async (req, res) => {
  const { 
    propertyId, 
    checkIn, 
    checkOut, 
    guests, 
    totalAmount,
    paymentMethod,
    specialRequests 
  } = req.body;

  // Validate property exists
  const property = await Property.findById(propertyId);
  if (!property) {
    throw new AppError('Объект недвижимости не найден', 404, 'PROPERTY_NOT_FOUND');
  }

  // Check availability
  const existingBookings = await Booking.find({
    propertyId,
    status: { $in: ['confirmed', 'pending'] },
    $or: [
      {
        checkIn: { $lte: new Date(checkOut) },
        checkOut: { $gte: new Date(checkIn) }
      }
    ]
  });

  if (existingBookings.length > 0) {
    throw new AppError('Объект недоступен на выбранные даты', 400, 'PROPERTY_UNAVAILABLE');
  }

  // Calculate nights and validate total amount
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  
  if (nights <= 0) {
    throw new AppError('Дата выезда должна быть после даты заезда', 400, 'INVALID_DATES');
  }

  const calculatedAmount = nights * property.pricePerNight;
  if (Math.abs(totalAmount - calculatedAmount) > 1) { // Allow 1 unit difference for rounding
    throw new AppError('Неверная сумма бронирования', 400, 'INVALID_AMOUNT');
  }

  // Create booking
  const booking = await Booking.create({
    userId: req.user._id,
    propertyId,
    hostId: property.hostId,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests,
    nights,
    pricePerNight: property.pricePerNight,
    totalAmount,
    paymentMethod,
    specialRequests,
    status: paymentMethod === 'crypto' ? 'pending_payment' : 'pending'
  });

  // Populate booking with property and user details
  await booking.populate([
    { path: 'propertyId', select: 'title location images' },
    { path: 'userId', select: 'firstName lastName email' },
    { path: 'hostId', select: 'firstName lastName email' }
  ]);

  res.status(201).json({
    success: true,
    message: 'Бронирование создано успешно',
    data: {
      booking
    }
  });
});

// Get user bookings
const getBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10, type = 'guest' } = req.query;

  const filter = {};
  
  // Filter by user role (guest bookings or host bookings)
  if (type === 'host') {
    filter.hostId = req.user._id;
  } else {
    filter.userId = req.user._id;
  }

  if (status) {
    filter.status = status;
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { createdAt: -1 },
    populate: [
      { path: 'propertyId', select: 'title location images pricePerNight' },
      { path: 'userId', select: 'firstName lastName email avatar' },
      { path: 'hostId', select: 'firstName lastName email avatar' }
    ]
  };

  const bookings = await Booking.paginate(filter, options);

  res.json({
    success: true,
    data: {
      bookings: bookings.docs,
      pagination: {
        page: bookings.page,
        pages: bookings.totalPages,
        total: bookings.totalDocs,
        limit: bookings.limit
      }
    }
  });
});

// Get single booking
const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('propertyId', 'title location images amenities')
    .populate('userId', 'firstName lastName email phone avatar')
    .populate('hostId', 'firstName lastName email phone avatar');

  if (!booking) {
    throw new AppError('Бронирование не найдено', 404, 'BOOKING_NOT_FOUND');
  }

  // Check if user has access to this booking
  const isOwner = booking.userId._id.toString() === req.user._id.toString();
  const isHost = booking.hostId._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isHost && !isAdmin) {
    throw new AppError('Доступ к бронированию запрещен', 403, 'ACCESS_DENIED');
  }

  res.json({
    success: true,
    data: {
      booking
    }
  });
});

// Update booking
const updateBooking = asyncHandler(async (req, res) => {
  const { status, specialRequests, paymentStatus } = req.body;

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new AppError('Бронирование не найдено', 404, 'BOOKING_NOT_FOUND');
  }

  // Check permissions
  const isOwner = booking.userId.toString() === req.user._id.toString();
  const isHost = booking.hostId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isHost && !isAdmin) {
    throw new AppError('Доступ к изменению бронирования запрещен', 403, 'ACCESS_DENIED');
  }

  // Update allowed fields based on user role
  const updates = {};

  if (isOwner) {
    // Guests can update special requests and cancel
    if (specialRequests !== undefined) updates.specialRequests = specialRequests;
    if (status === 'cancelled') updates.status = status;
  }

  if (isHost || isAdmin) {
    // Hosts can confirm, reject, or update payment status
    if (status) updates.status = status;
    if (paymentStatus) updates.paymentStatus = paymentStatus;
  }

  if (status === 'confirmed') {
    updates.confirmedAt = new Date();
  }

  const updatedBooking = await Booking.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  ).populate([
    { path: 'propertyId', select: 'title location' },
    { path: 'userId', select: 'firstName lastName email' },
    { path: 'hostId', select: 'firstName lastName email' }
  ]);

  res.json({
    success: true,
    message: 'Бронирование обновлено',
    data: {
      booking: updatedBooking
    }
  });
});

// Cancel booking
const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new AppError('Бронирование не найдено', 404, 'BOOKING_NOT_FOUND');
  }

  // Check if user can cancel
  const isOwner = booking.userId.toString() === req.user._id.toString();
  const isHost = booking.hostId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isHost && !isAdmin) {
    throw new AppError('Доступ к отмене бронирования запрещен', 403, 'ACCESS_DENIED');
  }

  // Check if booking can be cancelled
  if (booking.status === 'cancelled') {
    throw new AppError('Бронирование уже отменено', 400, 'ALREADY_CANCELLED');
  }

  if (booking.status === 'completed') {
    throw new AppError('Нельзя отменить завершенное бронирование', 400, 'CANNOT_CANCEL_COMPLETED');
  }

  // Update booking status
  booking.status = 'cancelled';
  booking.cancelledAt = new Date();
  booking.cancelledBy = req.user._id;

  await booking.save();

  res.json({
    success: true,
    message: 'Бронирование отменено',
    data: {
      booking
    }
  });
});

// Get booking statistics
const getBookingStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { type = 'guest' } = req.query;

  const matchFilter = type === 'host' ? { hostId: userId } : { userId: userId };

  const stats = await Booking.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        cancelledBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
        totalRevenue: { $sum: '$totalAmount' },
        averageBookingValue: { $avg: '$totalAmount' }
      }
    }
  ]);

  const monthlyStats = await Booking.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        count: { $sum: 1 },
        revenue: { $sum: '$totalAmount' }
      }
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);

  res.json({
    success: true,
    data: {
      overview: stats[0] || {
        totalBookings: 0,
        confirmedBookings: 0,
        cancelledBookings: 0,
        totalRevenue: 0,
        averageBookingValue: 0
      },
      monthlyStats
    }
  });
});

module.exports = {
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  getBookingStats
};