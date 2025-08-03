const express = require('express');
const { 
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  deleteProperty,
  searchProperties,
  getPropertyStats
} = require('../controllers/propertyController');

const { authMiddleware, optionalAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Public routes (no auth required)
router.get('/', optionalAuth, getProperties);
router.get('/search', optionalAuth, searchProperties);
router.get('/:id', optionalAuth, getProperty);

// Protected routes
router.use(authMiddleware);

// Host/Admin only routes
router.post('/', requireRole('host', 'admin'), createProperty);
router.put('/:id', requireRole('host', 'admin'), updateProperty);
router.delete('/:id', requireRole('host', 'admin'), deleteProperty);
router.get('/stats/:id', requireRole('host', 'admin'), getPropertyStats);

module.exports = router;