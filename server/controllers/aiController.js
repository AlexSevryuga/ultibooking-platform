const Property = require('../models/Property');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const config = require('../config/config');

// Real OpenAI integration
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: config.openai.apiKey
});

const generateOpenAIResponse = async (prompt, model = 'gpt-4') => {
  try {
    const completion = await openai.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful travel assistant for UltiBooking platform. Provide accurate and helpful information about travel, accommodations, and booking.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    return completion;
  } catch (error) {
    console.error('OpenAI API Error:', error.message);
    throw new AppError('Ошибка AI сервиса', 500, 'AI_SERVICE_ERROR');
  }
};

// Generate personalized recommendations
const generateRecommendations = asyncHandler(async (req, res) => {
  const userId = req.user?._id;
  const { location, budget, preferences, guests = 2 } = req.query;

  let filter = { status: 'active' };
  let recommendations = [];

  // Basic filtering
  if (location) {
    filter['location.city'] = new RegExp(location, 'i');
  }

  if (budget) {
    filter['pricing.basePrice'] = { $lte: parseFloat(budget) };
  }

  if (guests) {
    filter['capacity.guests'] = { $gte: parseInt(guests) };
  }

  // Get properties
  let properties = await Property.find(filter)
    .populate('hostId', 'firstName lastName stats.averageRating')
    .limit(20)
    .sort({ 'stats.averageRating': -1, 'stats.views': -1 });

  // If user is logged in, personalize based on their preferences and history
  if (userId) {
    const user = await User.findById(userId);
    const userBookings = await Booking.find({ userId }).populate('propertyId');

    // Simple recommendation logic based on user preferences
    if (user.preferences) {
      const userPrefs = user.preferences;
      
      properties = properties.map(property => {
        let score = property.stats.averageRating * 20; // Base score from rating
        
        // Boost score based on user preferences
        if (userPrefs.propertyTypes?.includes(property.propertyType)) {
          score += 30;
        }
        
        if (userPrefs.amenities?.some(amenity => property.amenities.includes(amenity))) {
          score += 20;
        }
        
        if (userPrefs.travelStyle === 'eco' && property.ecoFriendly.isEcoFriendly) {
          score += 25;
        }
        
        if (userPrefs.priceRange) {
          const price = property.pricing.basePrice;
          if (price >= userPrefs.priceRange.min && price <= userPrefs.priceRange.max) {
            score += 15;
          }
        }
        
        return {
          ...property.toObject(),
          aiScore: Math.min(score, 100),
          reasons: [
            score >= 80 ? 'Высокий рейтинг и соответствие предпочтениям' :
            score >= 60 ? 'Хорошее соответствие вашим предпочтениям' :
            'Популярный выбор среди путешественников'
          ]
        };
      });
      
      // Sort by AI score
      properties.sort((a, b) => b.aiScore - a.aiScore);
    }
  }

  recommendations = properties.slice(0, 12);

  res.json({
    success: true,
    data: {
      recommendations,
      aiPowered: !!userId,
      totalFound: properties.length,
      message: userId ? 
        'Персонализированные рекомендации на основе ваших предпочтений' :
        'Популярные варианты (войдите для персонализированных рекомендаций)'
    }
  });
});

// Predict price for a property/booking using AI
const predictPrice = asyncHandler(async (req, res) => {
  const { 
    location, 
    propertyType, 
    guests, 
    checkIn, 
    checkOut,
    amenities = []
  } = req.body;

  // Create AI prompt for price prediction
  const prompt = `Analyze and predict the optimal price for a ${propertyType || 'accommodation'} in ${location || 'a location'} for ${guests || 2} guests from ${checkIn} to ${checkOut}. 
  
  Amenities: ${amenities.join(', ') || 'standard amenities'}
  
  Consider factors like:
  - Location demand and seasonality
  - Property type and amenities
  - Number of guests
  - Market trends
  - Competition pricing
  
  Provide a price prediction in RUB with confidence level and reasoning.`;

  try {
    // Get AI prediction
    const aiResponse = await generateOpenAIResponse(prompt, 'gpt-4');
    const aiContent = aiResponse.choices[0].message.content;

    // Parse AI response and extract price information
    const priceMatch = aiContent.match(/(\d{1,3}(?:,\d{3})*|\d+)\s*руб/i);
    const predictedPrice = priceMatch ? parseInt(priceMatch[1].replace(/,/g, '')) : 5000;

    // Calculate price range and confidence
    const priceRange = {
      min: Math.round(predictedPrice * 0.85),
      max: Math.round(predictedPrice * 1.15)
    };

    const confidence = Math.min(95, 70 + (amenities.length * 3) + (location ? 15 : 0));

    // Seasonal adjustment
    const checkInDate = new Date(checkIn);
    const month = checkInDate.getMonth();
    const isHighSeason = [5, 6, 7, 11, 0].includes(month);

    const prediction = {
      predictedPrice: predictedPrice,
      priceRange: priceRange,
      confidence: confidence,
      aiAnalysis: aiContent,
      factors: [
        `Локация: ${location || 'не указана'}`,
        `Тип недвижимости: ${propertyType || 'стандартный'}`,
        `Количество гостей: ${guests || 2}`,
        `Сезон: ${isHighSeason ? 'высокий' : 'низкий'}`,
        `Удобства: ${amenities.length} премиум`
      ],
      recommendations: [
        confidence > 90 ? 'Высокая точность AI прогноза' : 'Средняя точность прогноза',
        isHighSeason ? 'Рассмотрите бронирование заранее' : 'Хорошее время для поиска скидок',
        predictedPrice > 5000 ? 'Премиальный сегмент' : 'Бюджетный вариант'
      ],
      aiPowered: true
    };

    res.json({
      success: true,
      data: {
        prediction
      }
    });
  } catch (error) {
    console.error('AI Price Prediction Error:', error);
    
    // Fallback to basic prediction if AI fails
    let basePrice = 3000;
    if (location?.toLowerCase() === 'москва') basePrice *= 2.5;
    if (propertyType === 'villa') basePrice *= 1.8;
    
    const prediction = {
      predictedPrice: Math.round(basePrice),
      priceRange: {
        min: Math.round(basePrice * 0.85),
        max: Math.round(basePrice * 1.15)
      },
      confidence: 60,
      aiPowered: false,
      factors: ['Базовый расчет (AI недоступен)'],
      recommendations: ['Используйте базовый расчет']
    };

    res.json({
      success: true,
      data: {
        prediction
      }
    });
  }
});

// Analyze reviews sentiment using AI
const analyzeReviews = asyncHandler(async (req, res) => {
  const { propertyId, reviews } = req.body;

  if (!reviews || !Array.isArray(reviews)) {
    throw new AppError('Отзывы обязательны для анализа', 400, 'REVIEWS_REQUIRED');
  }

  try {
    // Create AI prompt for sentiment analysis
    const reviewsText = reviews.map(r => `Rating: ${r.rating}/5, Review: ${r.text}`).join('\n');
    
    const prompt = `Analyze the sentiment and provide insights for these hotel/accommodation reviews:

${reviewsText}

Please provide:
1. Overall sentiment analysis (positive/neutral/negative percentages)
2. Key themes and topics mentioned
3. Areas of strength and improvement
4. Specific recommendations for the property
5. Overall rating trend analysis

Respond in Russian with detailed analysis.`;

    // Get AI analysis
    const aiResponse = await generateOpenAIResponse(prompt, 'gpt-4');
    const aiContent = aiResponse.choices[0].message.content;

    // Calculate basic statistics
    const averageRating = reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length;
    
    // Basic sentiment calculation as fallback
    let positive = 0, neutral = 0, negative = 0;
    reviews.forEach(review => {
      const rating = review.rating || 0;
      if (rating >= 4) positive++;
      else if (rating <= 2) negative++;
      else neutral++;
    });

    const analysis = {
      totalReviews: reviews.length,
      averageRating: averageRating,
      sentiment: {
        positive: Math.round((positive / reviews.length) * 100),
        neutral: Math.round((neutral / reviews.length) * 100),
        negative: Math.round((negative / reviews.length) * 100)
      },
      aiAnalysis: aiContent,
      insights: [
        averageRating > 4.5 ? 'Отличные отзывы гостей' :
        averageRating > 4.0 ? 'Хорошие отзывы гостей' :
        averageRating > 3.5 ? 'Средние отзывы гостей' :
        'Требует улучшения'
      ],
      aiPowered: true
    };

    res.json({
      success: true,
      data: {
        analysis
      }
    });
  } catch (error) {
    console.error('AI Review Analysis Error:', error);
    
    // Fallback to basic analysis
    const averageRating = reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length;
    
    const analysis = {
      totalReviews: reviews.length,
      averageRating: averageRating,
      sentiment: {
        positive: 60,
        neutral: 25,
        negative: 15
      },
      insights: ['Базовый анализ (AI недоступен)'],
      aiPowered: false
    };

    res.json({
      success: true,
      data: {
        analysis
      }
    });
  }
});

// Chatbot response
const getChatbotResponse = asyncHandler(async (req, res) => {
  const { message, context } = req.body;

  if (!message) {
    throw new AppError('Сообщение обязательно', 400, 'MESSAGE_REQUIRED');
  }

  // Mock chatbot responses
  const responses = {
    booking: 'Я помогу вам с бронированием! Укажите даты и количество гостей.',
    price: 'Цены зависят от локации, дат и типа жилья. Воспользуйтесь поиском для точных цен.',
    payment: 'Мы принимаем карты, PayPal и 6 видов криптовалют (BTC, ETH, USDT, BNB, LTC, MATIC).',
    cancel: 'Вы можете отменить бронирование в личном кабинете до 24 часов до заезда.',
    default: 'Спасибо за вопрос! Я помогу найти ответ. Можете уточнить, что именно вас интересует?'
  };

  let response = responses.default;
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('бронир') || lowerMessage.includes('booking')) {
    response = responses.booking;
  } else if (lowerMessage.includes('цена') || lowerMessage.includes('price')) {
    response = responses.price;
  } else if (lowerMessage.includes('оплат') || lowerMessage.includes('payment')) {
    response = responses.payment;
  } else if (lowerMessage.includes('отмен') || lowerMessage.includes('cancel')) {
    response = responses.cancel;
  }

  res.json({
    success: true,
    data: {
      response,
      timestamp: new Date(),
      context: context || 'general'
    }
  });
});

// Generate property description using AI
const generatePropertyDescription = asyncHandler(async (req, res) => {
  const { propertyType, location, amenities, capacity, price, hostInfo } = req.body;

  try {
    // Create AI prompt for property description
    const prompt = `Create an engaging and detailed property description in Russian for a ${propertyType || 'accommodation'} in ${location || 'a great location'}.

Property details:
- Type: ${propertyType || 'accommodation'}
- Location: ${location || 'central location'}
- Capacity: ${capacity?.guests || 2} guests
- Amenities: ${amenities?.join(', ') || 'standard amenities'}
- Price: ${price ? `${price} RUB per night` : 'competitive pricing'}
- Host: ${hostInfo ? `Hosted by ${hostInfo}` : 'Professional host'}

Make the description:
1. Engaging and attractive
2. Highlight key features and amenities
3. Emphasize location benefits
4. Include travel tips for the area
5. Professional but warm tone
6. Optimized for booking conversion

Write in Russian with natural, appealing language.`;

    // Get AI-generated description
    const aiResponse = await generateOpenAIResponse(prompt, 'gpt-4');
    const description = aiResponse.choices[0].message.content;

    res.json({
      success: true,
      data: {
        description,
        generatedAt: new Date(),
        aiGenerated: true,
        aiPowered: true
      }
    });
  } catch (error) {
    console.error('AI Description Generation Error:', error);
    
    // Fallback to basic description
    const description = `Прекрасный ${propertyType || 'объект'} в ${location || 'отличном районе'} ` +
      `вместимостью до ${capacity?.guests || 2} гостей. ` +
      `${amenities?.length ? `Включает: ${amenities.slice(0, 3).join(', ')}.` : ''} ` +
      `Идеально подходит для комфортного отдыха с современными удобствами и отличным расположением.`;

    res.json({
      success: true,
      data: {
        description,
        generatedAt: new Date(),
        aiGenerated: true,
        aiPowered: false
      }
    });
  }
});

// Analyze user preferences
const analyzeUserPreferences = asyncHandler(async (req, res) => {
  const user = req.user;
  const userBookings = await Booking.find({ userId: user._id })
    .populate('propertyId')
    .limit(10);

  const analysis = {
    bookingHistory: userBookings.length,
    preferences: {
      propertyTypes: {},
      priceRange: { min: 0, max: 0 },
      popularAmenities: {},
      destinations: {}
    },
    recommendations: []
  };

  // Analyze booking patterns
  userBookings.forEach(booking => {
    const property = booking.propertyId;
    if (property) {
      // Property types
      analysis.preferences.propertyTypes[property.propertyType] = 
        (analysis.preferences.propertyTypes[property.propertyType] || 0) + 1;
      
      // Price tracking
      if (analysis.preferences.priceRange.max < property.pricing.basePrice) {
        analysis.preferences.priceRange.max = property.pricing.basePrice;
      }
      if (analysis.preferences.priceRange.min === 0 || 
          analysis.preferences.priceRange.min > property.pricing.basePrice) {
        analysis.preferences.priceRange.min = property.pricing.basePrice;
      }
      
      // Destinations
      const destination = property.location.city;
      analysis.preferences.destinations[destination] = 
        (analysis.preferences.destinations[destination] || 0) + 1;
      
      // Amenities
      property.amenities.forEach(amenity => {
        analysis.preferences.popularAmenities[amenity] = 
          (analysis.preferences.popularAmenities[amenity] || 0) + 1;
      });
    }
  });

  // Generate recommendations
  if (userBookings.length > 0) {
    analysis.recommendations.push('Рекомендуем объекты с вашими любимыми удобствами');
    analysis.recommendations.push('Попробуйте новые направления похожего стиля');
  } else {
    analysis.recommendations.push('Начните с популярных направлений');
    analysis.recommendations.push('Воспользуйтесь фильтрами для точного поиска');
  }

  res.json({
    success: true,
    data: {
      analysis
    }
  });
});

// Dynamic pricing analysis
const analyzeDynamicPricing = asyncHandler(async (req, res) => {
  const { propertyId, dates, basePrice } = req.body;

  if (!propertyId || !dates || !basePrice) {
    throw new AppError('Необходимы ID объекта, даты и базовая цена', 400, 'MISSING_PARAMS');
  }

  try {
    // Get historical booking data
    const historicalBookings = await Booking.find({
      propertyId,
      checkIn: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) }
    }).populate('propertyId');

    // Analyze demand patterns
    const demandAnalysis = {};
    const checkInDate = new Date(dates.checkIn);
    const checkOutDate = new Date(dates.checkOut);
    const daysDiff = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    // Calculate seasonal factors
    const month = checkInDate.getMonth();
    const isWeekend = checkInDate.getDay() === 0 || checkInDate.getDay() === 6;
    const isHoliday = [0, 1, 2, 5, 6, 7, 11, 12].includes(month); // Russian holidays

    let seasonalMultiplier = 1.0;
    if (isHoliday) seasonalMultiplier = 1.3;
    else if (isWeekend) seasonalMultiplier = 1.15;

    // Calculate optimal price
    const optimalPrice = Math.round(basePrice * seasonalMultiplier);
    const priceRange = {
      min: Math.round(optimalPrice * 0.9),
      recommended: optimalPrice,
      max: Math.round(optimalPrice * 1.2)
    };

    // AI-powered insights
    const prompt = `Analyze pricing strategy for a property booking:

Base price: ${basePrice} RUB
Season: ${isHoliday ? 'Holiday season' : isWeekend ? 'Weekend' : 'Regular day'}
Duration: ${daysDiff} days
Historical bookings: ${historicalBookings.length}

Provide pricing recommendations in Russian with:
1. Optimal price range
2. Market positioning
3. Competitive advantages
4. Revenue optimization tips`;

    const aiResponse = await generateOpenAIResponse(prompt, 'gpt-4');
    const aiInsights = aiResponse.choices[0].message.content;

    const analysis = {
      basePrice: basePrice,
      optimalPrice: optimalPrice,
      priceRange: priceRange,
      factors: {
        seasonal: seasonalMultiplier,
        weekend: isWeekend,
        holiday: isHoliday,
        duration: daysDiff
      },
      recommendations: [
        `Рекомендуемая цена: ${optimalPrice} RUB`,
        isHoliday ? 'Высокий сезон - можно повысить цену' : 'Стандартный сезон',
        daysDiff > 7 ? 'Длительное пребывание - скидка 10%' : 'Краткосрочное пребывание',
        'Мониторьте конкурентов для оптимального позиционирования'
      ],
      aiInsights: aiInsights,
      aiPowered: true
    };

    res.json({
      success: true,
      data: {
        analysis
      }
    });
  } catch (error) {
    console.error('Dynamic Pricing Analysis Error:', error);
    
    // Fallback analysis
    const analysis = {
      basePrice: basePrice,
      optimalPrice: Math.round(basePrice * 1.1),
      priceRange: {
        min: Math.round(basePrice * 0.9),
        recommended: Math.round(basePrice * 1.1),
        max: Math.round(basePrice * 1.3)
      },
      factors: {
        seasonal: 1.0,
        weekend: false,
        holiday: false,
        duration: 1
      },
      recommendations: ['Базовый анализ (AI недоступен)'],
      aiPowered: false
    };

    res.json({
      success: true,
      data: {
        analysis
      }
    });
  }
});

// Market trend analysis
const analyzeMarketTrends = asyncHandler(async (req, res) => {
  const { location, propertyType, timeframe = '3months' } = req.query;

  try {
    // Get market data
    const properties = await Property.find({
      'location.city': new RegExp(location || '', 'i'),
      propertyType: propertyType || { $exists: true },
      status: 'active'
    }).populate('hostId', 'stats.averageRating');

    // Calculate market statistics
    const prices = properties.map(p => p.pricing.basePrice).filter(p => p > 0);
    const avgPrice = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
    const occupancyRate = properties.length > 0 ? 
      (await Booking.countDocuments({ 
        propertyId: { $in: properties.map(p => p._id) },
        checkIn: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }
      }) / properties.length) * 100 : 0;

    // AI trend analysis
    const prompt = `Analyze market trends for ${propertyType || 'accommodation'} in ${location || 'the market'}:

Market data:
- Average price: ${avgPrice} RUB
- Total properties: ${properties.length}
- Occupancy rate: ${occupancyRate.toFixed(1)}%
- Timeframe: ${timeframe}

Provide market insights in Russian including:
1. Price trends and predictions
2. Demand analysis
3. Investment opportunities
4. Risk factors
5. Recommendations for hosts and guests`;

    const aiResponse = await generateOpenAIResponse(prompt, 'gpt-4');
    const aiAnalysis = aiResponse.choices[0].message.content;

    const trends = {
      location: location || 'Общий рынок',
      propertyType: propertyType || 'Все типы',
      timeframe: timeframe,
      statistics: {
        averagePrice: Math.round(avgPrice),
        totalProperties: properties.length,
        occupancyRate: Math.round(occupancyRate),
        priceRange: {
          min: Math.min(...prices),
          max: Math.max(...prices)
        }
      },
      insights: [
        avgPrice > 5000 ? 'Премиальный сегмент рынка' : 'Бюджетный сегмент',
        occupancyRate > 70 ? 'Высокий спрос' : occupancyRate > 40 ? 'Средний спрос' : 'Низкий спрос',
        properties.length > 100 ? 'Конкурентный рынок' : 'Развивающийся рынок'
      ],
      aiAnalysis: aiAnalysis,
      aiPowered: true
    };

    res.json({
      success: true,
      data: {
        trends
      }
    });
  } catch (error) {
    console.error('Market Trends Analysis Error:', error);
    
    const trends = {
      location: location || 'Общий рынок',
      propertyType: propertyType || 'Все типы',
      timeframe: timeframe,
      statistics: {
        averagePrice: 4000,
        totalProperties: 0,
        occupancyRate: 60,
        priceRange: { min: 2000, max: 8000 }
      },
      insights: ['Базовый анализ (AI недоступен)'],
      aiPowered: false
    };

    res.json({
      success: true,
      data: {
        trends
      }
    });
  }
});

// Personalized notifications
const generatePersonalizedNotifications = asyncHandler(async (req, res) => {
  const user = req.user;
  const { type = 'all' } = req.query;

  try {
    // Get user data
    const userBookings = await Booking.find({ userId: user._id })
      .populate('propertyId')
      .sort({ checkIn: -1 })
      .limit(5);

    const userPreferences = user.preferences || {};
    const notifications = [];

    // Booking-related notifications
    if (type === 'all' || type === 'booking') {
      const upcomingBookings = userBookings.filter(b => 
        new Date(b.checkIn) > new Date() && 
        new Date(b.checkIn) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      );

      if (upcomingBookings.length > 0) {
        notifications.push({
          type: 'upcoming_booking',
          title: 'Ближайшее бронирование',
          message: `У вас запланирован заезд через ${Math.ceil((new Date(upcomingBookings[0].checkIn) - new Date()) / (1000 * 60 * 60 * 24))} дней`,
          priority: 'high',
          action: 'view_booking'
        });
      }
    }

    // Price drop notifications
    if (type === 'all' || type === 'price') {
      const favoriteDestinations = Object.keys(userPreferences.destinations || {});
      if (favoriteDestinations.length > 0) {
        notifications.push({
          type: 'price_drop',
          title: 'Снижение цен',
          message: `Снижение цен на объекты в ${favoriteDestinations[0]}`,
          priority: 'medium',
          action: 'view_deals'
        });
      }
    }

    // AI-generated personalized recommendations
    if (type === 'all' || type === 'recommendation') {
      const prompt = `Generate personalized travel recommendations for a user:

User preferences:
- Property types: ${userPreferences.propertyTypes?.join(', ') || 'not specified'}
- Price range: ${userPreferences.priceRange?.min || 0} - ${userPreferences.priceRange?.max || 10000} RUB
- Travel style: ${userPreferences.travelStyle || 'not specified'}
- Recent bookings: ${userBookings.length}

Create 2-3 personalized recommendations in Russian for:
1. New destinations to try
2. Property types to explore
3. Seasonal deals or opportunities`;

      const aiResponse = await generateOpenAIResponse(prompt, 'gpt-4');
      const aiRecommendations = aiResponse.choices[0].message.content;

      notifications.push({
        type: 'ai_recommendation',
        title: 'Персональные рекомендации',
        message: aiRecommendations,
        priority: 'low',
        action: 'view_recommendations',
        aiGenerated: true
      });
    }

    res.json({
      success: true,
      data: {
        notifications,
        totalCount: notifications.length,
        aiPowered: true
      }
    });
  } catch (error) {
    console.error('Personalized Notifications Error:', error);
    
    const notifications = [
      {
        type: 'general',
        title: 'Добро пожаловать',
        message: 'Исследуйте новые направления для путешествий',
        priority: 'low',
        action: 'explore'
      }
    ];

    res.json({
      success: true,
      data: {
        notifications,
        totalCount: notifications.length,
        aiPowered: false
      }
    });
  }
});

// Search optimization
const optimizeSearch = asyncHandler(async (req, res) => {
  const { query, filters, userPreferences } = req.body;
  const userId = req.user?._id;

  try {
    // Build optimized search query
    let searchQuery = { status: 'active' };
    let sortOptions = {};

    // Text search
    if (query) {
      searchQuery.$text = { $search: query };
      sortOptions.score = { $meta: 'textScore' };
    }

    // Apply filters
    if (filters) {
      if (filters.location) {
        searchQuery['location.city'] = new RegExp(filters.location, 'i');
      }
      if (filters.priceRange) {
        searchQuery['pricing.basePrice'] = {
          $gte: filters.priceRange.min,
          $lte: filters.priceRange.max
        };
      }
      if (filters.guests) {
        searchQuery['capacity.guests'] = { $gte: filters.guests };
      }
      if (filters.amenities) {
        searchQuery.amenities = { $all: filters.amenities };
      }
    }

    // Get properties
    let properties = await Property.find(searchQuery)
      .populate('hostId', 'firstName lastName stats.averageRating')
      .sort(sortOptions)
      .limit(50);

    // AI-powered ranking for logged-in users
    if (userId && userPreferences) {
      properties = properties.map(property => {
        let score = property.stats.averageRating * 20;
        
        // Boost based on user preferences
        if (userPreferences.propertyTypes?.includes(property.propertyType)) {
          score += 30;
        }
        
        if (userPreferences.amenities?.some(a => property.amenities.includes(a))) {
          score += 20;
        }
        
        if (userPreferences.priceRange) {
          const price = property.pricing.basePrice;
          if (price >= userPreferences.priceRange.min && price <= userPreferences.priceRange.max) {
            score += 15;
          }
        }
        
        return {
          ...property.toObject(),
          relevanceScore: Math.min(score, 100)
        };
      });
      
      properties.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }

    // AI search insights
    const prompt = `Analyze search results for: "${query || 'general search'}"

Results:
- Total found: ${properties.length}
- Filters applied: ${JSON.stringify(filters || {})}
- User preferences: ${JSON.stringify(userPreferences || {})}

Provide search optimization insights in Russian:
1. Search effectiveness
2. Filter recommendations
3. Alternative search terms
4. Result quality assessment`;

    const aiResponse = await generateOpenAIResponse(prompt, 'gpt-4');
    const aiInsights = aiResponse.choices[0].message.content;

    const searchResults = {
      query: query || 'general',
      filters: filters || {},
      results: properties.slice(0, 20),
      totalFound: properties.length,
      aiInsights: aiInsights,
      recommendations: [
        properties.length > 20 ? 'Попробуйте более специфичные фильтры' : 'Результаты найдены',
        filters?.priceRange ? 'Ценовой диапазон применен' : 'Укажите бюджет для точности',
        filters?.location ? 'Локация уточнена' : 'Укажите город для лучших результатов'
      ],
      aiPowered: true
    };

    res.json({
      success: true,
      data: {
        searchResults
      }
    });
  } catch (error) {
    console.error('Search Optimization Error:', error);
    
    const searchResults = {
      query: query || 'general',
      filters: filters || {},
      results: [],
      totalFound: 0,
      recommendations: ['Базовый поиск (AI недоступен)'],
      aiPowered: false
    };

    res.json({
      success: true,
      data: {
        searchResults
      }
    });
  }
});

module.exports = {
  generateRecommendations,
  predictPrice,
  analyzeReviews,
  getChatbotResponse,
  generatePropertyDescription,
  analyzeUserPreferences,
  analyzeDynamicPricing,
  analyzeMarketTrends,
  generatePersonalizedNotifications,
  optimizeSearch
};