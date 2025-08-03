const express = require('express');
const { 
  createBooking,
  getBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  getBookingStats
} = require('../controllers/bookingController');

const { authMiddleware, requireEmailVerification } = require('../middleware/auth');

const router = express.Router();

// All booking routes require authentication
router.use(authMiddleware);
router.use(requireEmailVerification);

// Booking CRUD operations
router.post('/', createBooking);
router.get('/', getBookings);
router.get('/stats', getBookingStats);
router.get('/:id', getBooking);
router.put('/:id', updateBooking);
router.delete('/:id', cancelBooking);

module.exports = router;