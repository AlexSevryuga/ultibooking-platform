const express = require('express');
const { 
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  getUserBookings,
  getUserReviews,
  blockUser,
  unblockUser
} = require('../controllers/userController');

const { authMiddleware, requireRole, requireOwnership } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Public user routes (authenticated users can see other users)
router.get('/:id', getUser);
router.get('/:id/bookings', getUserBookings);
router.get('/:id/reviews', getUserReviews);

// Self-management routes (users can manage their own data)
router.put('/:id', requireOwnership(User, 'id'), updateUser);
router.delete('/:id', requireOwnership(User, 'id'), deleteUser);

// Admin only routes
router.get('/', requireRole('admin'), getAllUsers);
router.put('/:id/block', requireRole('admin'), blockUser);
router.put('/:id/unblock', requireRole('admin'), unblockUser);

module.exports = router;