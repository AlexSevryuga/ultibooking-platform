const User = require('../models/User');
const Booking = require('../models/Booking');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

// Get all users (Admin only)
const getAllUsers = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 20, 
    role, 
    isActive, 
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build filter
  let filter = {};

  if (role) {
    filter.role = role;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === 'true';
  }

  if (search) {
    filter.$or = [
      { firstName: new RegExp(search, 'i') },
      { lastName: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') }
    ];
  }

  // Build sort
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    select: '-password'
  };

  const users = await User.paginate(filter, options);

  res.json({
    success: true,
    data: {
      users: users.docs,
      pagination: {
        page: users.page,
        pages: users.totalPages,
        total: users.totalDocs,
        limit: users.limit
      }
    }
  });
});

// Get single user
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    throw new AppError('Пользователь не найден', 404, 'USER_NOT_FOUND');
  }

  // Users can only see their own detailed info or public info of others
  let userData = {
    _id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    avatar: user.avatar,
    role: user.role,
    createdAt: user.createdAt,
    stats: user.stats
  };

  // If requesting own profile or admin, return full data
  if (req.user._id.toString() === user._id.toString() || req.user.role === 'admin') {
    userData = user;
  }

  res.json({
    success: true,
    data: {
      user: userData
    }
  });
});

// Update user
const updateUser = asyncHandler(async (req, res) => {
  const allowedUpdates = [
    'firstName', 'lastName', 'phone', 'avatar', 'profile',
    'preferences', 'cryptoWallets'
  ];

  // Admin can update additional fields
  if (req.user.role === 'admin') {
    allowedUpdates.push('role', 'isActive', 'isBlocked', 'emailVerified', 'phoneVerified');
  }

  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    throw new AppError('Пользователь не найден', 404, 'USER_NOT_FOUND');
  }

  res.json({
    success: true,
    message: 'Профиль пользователя обновлен',
    data: {
      user
    }
  });
});

// Delete user (soft delete)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError('Пользователь не найден', 404, 'USER_NOT_FOUND');
  }

  // Deactivate instead of delete
  user.isActive = false;
  await user.save();

  res.json({
    success: true,
    message: 'Аккаунт пользователя деактивирован'
  });
});

// Get user bookings
const getUserBookings = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    status,
    type = 'guest' // guest or host
  } = req.query;

  const userId = req.params.id;

  // Check if user can access these bookings
  if (req.user._id.toString() !== userId && req.user.role !== 'admin') {
    throw new AppError('Доступ запрещен', 403, 'ACCESS_DENIED');
  }

  const filter = {};
  
  if (type === 'host') {
    filter.hostId = userId;
  } else {
    filter.userId = userId;
  }

  if (status) {
    filter.status = status;
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { createdAt: -1 },
    populate: [
      { path: 'propertyId', select: 'title location images' },
      { path: 'userId', select: 'firstName lastName avatar' },
      { path: 'hostId', select: 'firstName lastName avatar' }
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

// Get user reviews
const getUserReviews = asyncHandler(async (req, res) => {
  const userId = req.params.id;

  // For now, return placeholder - will implement when Review model is created
  res.json({
    success: true,
    data: {
      reviews: [],
      message: 'Система отзывов будет реализована в следующей версии'
    }
  });
});

// Block user (Admin only)
const blockUser = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError('Пользователь не найден', 404, 'USER_NOT_FOUND');
  }

  user.isBlocked = true;
  user.blockReason = reason || 'Заблокирован администратором';
  user.blockedAt = new Date();
  user.blockedBy = req.user._id;

  await user.save();

  res.json({
    success: true,
    message: 'Пользователь заблокирован',
    data: {
      user: {
        _id: user._id,
        email: user.email,
        isBlocked: user.isBlocked,
        blockReason: user.blockReason
      }
    }
  });
});

// Unblock user (Admin only)
const unblockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError('Пользователь не найден', 404, 'USER_NOT_FOUND');
  }

  user.isBlocked = false;
  user.blockReason = undefined;
  user.blockedAt = undefined;
  user.blockedBy = undefined;

  await user.save();

  res.json({
    success: true,
    message: 'Пользователь разблокирован',
    data: {
      user: {
        _id: user._id,
        email: user.email,
        isBlocked: user.isBlocked
      }
    }
  });
});

module.exports = {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  getUserBookings,
  getUserReviews,
  blockUser,
  unblockUser
};