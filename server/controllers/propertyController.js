const Property = require('../models/Property');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

// Create new property
const createProperty = asyncHandler(async (req, res) => {
  const propertyData = {
    ...req.body,
    hostId: req.user._id
  };

  const property = await Property.create(propertyData);

  res.status(201).json({
    success: true,
    message: 'Объект недвижимости создан успешно',
    data: {
      property
    }
  });
});

// Get all properties with filtering
const getProperties = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    city,
    country,
    propertyType,
    minPrice,
    maxPrice,
    guests,
    amenities,
    isEcoFriendly,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build filter query
  let filter = { status: 'active' };

  if (city) {
    filter['location.city'] = new RegExp(city, 'i');
  }

  if (country) {
    filter['location.country'] = new RegExp(country, 'i');
  }

  if (propertyType) {
    filter.propertyType = propertyType;
  }

  if (guests) {
    filter['capacity.guests'] = { $gte: parseInt(guests) };
  }

  if (minPrice || maxPrice) {
    filter['pricing.basePrice'] = {};
    if (minPrice) filter['pricing.basePrice'].$gte = parseFloat(minPrice);
    if (maxPrice) filter['pricing.basePrice'].$lte = parseFloat(maxPrice);
  }

  if (amenities) {
    const amenitiesArray = Array.isArray(amenities) ? amenities : [amenities];
    filter.amenities = { $in: amenitiesArray };
  }

  if (isEcoFriendly === 'true') {
    filter['ecoFriendly.isEcoFriendly'] = true;
  }

  // Build sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort,
    populate: [
      { path: 'hostId', select: 'firstName lastName avatar stats.averageRating' }
    ]
  };

  const properties = await Property.paginate(filter, options);

  res.json({
    success: true,
    data: {
      properties: properties.docs,
      pagination: {
        page: properties.page,
        pages: properties.totalPages,
        total: properties.totalDocs,
        limit: properties.limit
      }
    }
  });
});

// Get single property
const getProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id)
    .populate('hostId', 'firstName lastName avatar profile.bio stats joinedAt');

  if (!property) {
    throw new AppError('Объект недвижимости не найден', 404, 'PROPERTY_NOT_FOUND');
  }

  // Increment view count
  await Property.findByIdAndUpdate(req.params.id, {
    $inc: { 'stats.views': 1 }
  });

  res.json({
    success: true,
    data: {
      property
    }
  });
});

// Update property
const updateProperty = asyncHandler(async (req, res) => {
  let property = await Property.findById(req.params.id);

  if (!property) {
    throw new AppError('Объект недвижимости не найден', 404, 'PROPERTY_NOT_FOUND');
  }

  // Check ownership
  if (property.hostId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Доступ запрещен', 403, 'ACCESS_DENIED');
  }

  property = await Property.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );

  res.json({
    success: true,
    message: 'Объект недвижимости обновлен',
    data: {
      property
    }
  });
});

// Delete property
const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    throw new AppError('Объект недвижимости не найден', 404, 'PROPERTY_NOT_FOUND');
  }

  // Check ownership
  if (property.hostId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Доступ запрещен', 403, 'ACCESS_DENIED');
  }

  // Soft delete - change status instead of removing
  property.status = 'deleted';
  await property.save();

  res.json({
    success: true,
    message: 'Объект недвижимости удален'
  });
});

// Search properties with advanced filters
const searchProperties = asyncHandler(async (req, res) => {
  const {
    query,
    location,
    checkIn,
    checkOut,
    guests,
    lat,
    lng,
    radius = 5000,
    page = 1,
    limit = 12
  } = req.query;

  let searchFilter = { status: 'active' };

  // Text search
  if (query) {
    searchFilter.$text = { $search: query };
  }

  // Location search
  if (location) {
    searchFilter.$or = [
      { 'location.city': new RegExp(location, 'i') },
      { 'location.region': new RegExp(location, 'i') },
      { 'location.country': new RegExp(location, 'i') },
      { 'location.address': new RegExp(location, 'i') }
    ];
  }

  // Geolocation search
  if (lat && lng) {
    searchFilter['location.coordinates'] = {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)]
        },
        $maxDistance: parseInt(radius)
      }
    };
  }

  // Guest capacity
  if (guests) {
    searchFilter['capacity.guests'] = { $gte: parseInt(guests) };
  }

  // Date availability (simplified - in production would check against bookings)
  if (checkIn && checkOut) {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    searchFilter.blockedDates = {
      $not: {
        $elemMatch: {
          from: { $lte: checkOutDate },
          to: { $gte: checkInDate }
        }
      }
    };
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: query ? { score: { $meta: 'textScore' } } : { createdAt: -1 },
    populate: [
      { path: 'hostId', select: 'firstName lastName avatar' }
    ]
  };

  const results = await Property.paginate(searchFilter, options);

  res.json({
    success: true,
    data: {
      properties: results.docs,
      pagination: {
        page: results.page,
        pages: results.totalPages,
        total: results.totalDocs,
        limit: results.limit
      }
    }
  });
});

// Get property statistics
const getPropertyStats = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    throw new AppError('Объект недвижимости не найден', 404, 'PROPERTY_NOT_FOUND');
  }

  // Check ownership
  if (property.hostId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Доступ запрещен', 403, 'ACCESS_DENIED');
  }

  const stats = {
    views: property.stats.views,
    bookings: property.stats.bookings,
    revenue: property.stats.revenue,
    averageRating: property.stats.averageRating,
    reviewCount: property.stats.reviewCount,
    responseRate: property.stats.responseRate,
    responseTime: property.stats.responseTime
  };

  res.json({
    success: true,
    data: {
      stats
    }
  });
});

module.exports = {
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  deleteProperty,
  searchProperties,
  getPropertyStats
};