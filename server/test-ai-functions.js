#!/usr/bin/env node

/**
 * 🧠 ТЕСТИРОВАНИЕ AI ФУНКЦИЙ ULTIBOOKING
 * ======================================
 * 
 * Этот файл тестирует все AI функции платформы:
 * - Персонализированные рекомендации
 * - Предсказание цен
 * - Анализ отзывов
 * - Чат-бот
 * - Генерация описаний
 * - Динамическое ценообразование
 * - Анализ трендов рынка
 * - Персонализированные уведомления
 * - Оптимизация поиска
 */

const axios = require('axios');
const config = require('./config/config');

const BASE_URL = `http://localhost:${config.server.port}/api`;

// Test data
const testData = {
  user: {
    email: 'test@example.com',
    password: 'testpass123'
  },
  property: {
    propertyType: 'apartment',
    location: 'Москва',
    amenities: ['wifi', 'kitchen', 'parking'],
    capacity: { guests: 4 },
    price: 5000
  },
  booking: {
    checkIn: '2024-02-15',
    checkOut: '2024-02-20',
    guests: 2
  }
};

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

// Helper function to make API calls
async function makeRequest(method, endpoint, data = null, token = null) {
  try {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await axios({
      method,
      url: `${BASE_URL}${endpoint}`,
      data,
      headers,
      timeout: 10000
    });

    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data || error.message 
    };
  }
}

// Test functions
async function testChatbot() {
  console.log(`${colors.blue}🤖 Тестирование чат-бота...${colors.reset}`);
  
  const response = await makeRequest('POST', '/ai/chatbot', {
    message: 'Как забронировать жилье?',
    context: 'booking'
  });

  if (response.success) {
    console.log(`${colors.green}✅ Чат-бот работает${colors.reset}`);
    console.log(`   Ответ: ${response.data.data.response.substring(0, 100)}...`);
  } else {
    console.log(`${colors.red}❌ Ошибка чат-бота: ${response.error.message}${colors.reset}`);
  }
}

async function testPricePrediction() {
  console.log(`${colors.blue}💰 Тестирование предсказания цен...${colors.reset}`);
  
  const response = await makeRequest('POST', '/ai/predict-price', {
    location: 'Москва',
    propertyType: 'apartment',
    guests: 2,
    checkIn: '2024-02-15',
    checkOut: '2024-02-20',
    amenities: ['wifi', 'kitchen']
  });

  if (response.success) {
    console.log(`${colors.green}✅ Предсказание цен работает${colors.reset}`);
    console.log(`   Предсказанная цена: ${response.data.data.prediction.predictedPrice} RUB`);
    console.log(`   Уверенность: ${response.data.data.prediction.confidence}%`);
  } else {
    console.log(`${colors.red}❌ Ошибка предсказания цен: ${response.error.message}${colors.reset}`);
  }
}

async function testRecommendations() {
  console.log(`${colors.blue}🎯 Тестирование рекомендаций...${colors.reset}`);
  
  const response = await makeRequest('GET', '/ai/recommendations?location=Москва&budget=5000&guests=2');

  if (response.success) {
    console.log(`${colors.green}✅ Рекомендации работают${colors.reset}`);
    console.log(`   Найдено: ${response.data.data.totalFound} объектов`);
    console.log(`   AI-powered: ${response.data.data.aiPowered}`);
  } else {
    console.log(`${colors.red}❌ Ошибка рекомендаций: ${response.error.message}${colors.reset}`);
  }
}

async function testMarketTrends() {
  console.log(`${colors.blue}📊 Тестирование анализа трендов рынка...${colors.reset}`);
  
  const response = await makeRequest('GET', '/ai/market-trends?location=Москва&propertyType=apartment');

  if (response.success) {
    console.log(`${colors.green}✅ Анализ трендов работает${colors.reset}`);
    console.log(`   Средняя цена: ${response.data.data.trends.statistics.averagePrice} RUB`);
    console.log(`   Загруженность: ${response.data.data.trends.statistics.occupancyRate}%`);
  } else {
    console.log(`${colors.red}❌ Ошибка анализа трендов: ${response.error.message}${colors.reset}`);
  }
}

async function testReviewAnalysis() {
  console.log(`${colors.blue}📝 Тестирование анализа отзывов...${colors.reset}`);
  
  const response = await makeRequest('POST', '/ai/analyze-reviews', {
    propertyId: 'test-property-id',
    reviews: [
      { rating: 5, text: 'Отличное место, очень чисто и уютно!' },
      { rating: 4, text: 'Хорошее расположение, но шумно' },
      { rating: 5, text: 'Прекрасный хост, все было идеально' }
    ]
  });

  if (response.success) {
    console.log(`${colors.green}✅ Анализ отзывов работает${colors.reset}`);
    console.log(`   Средний рейтинг: ${response.data.data.analysis.averageRating}`);
    console.log(`   Позитивных отзывов: ${response.data.data.analysis.sentiment.positive}%`);
  } else {
    console.log(`${colors.red}❌ Ошибка анализа отзывов: ${response.error.message}${colors.reset}`);
  }
}

async function testSearchOptimization() {
  console.log(`${colors.blue}🔍 Тестирование оптимизации поиска...${colors.reset}`);
  
  const response = await makeRequest('POST', '/ai/optimize-search', {
    query: 'квартира в центре',
    filters: {
      location: 'Москва',
      priceRange: { min: 3000, max: 8000 },
      guests: 2
    }
  });

  if (response.success) {
    console.log(`${colors.green}✅ Оптимизация поиска работает${colors.reset}`);
    console.log(`   Найдено: ${response.data.data.searchResults.totalFound} результатов`);
    console.log(`   AI-powered: ${response.data.data.searchResults.aiPowered}`);
  } else {
    console.log(`${colors.red}❌ Ошибка оптимизации поиска: ${response.error.message}${colors.reset}`);
  }
}

// Test authenticated functions
async function testAuthenticatedFunctions() {
  console.log(`${colors.blue}🔐 Тестирование защищенных функций...${colors.reset}`);
  
  // First, try to login or register
  const authResponse = await makeRequest('POST', '/auth/login', {
    email: testData.user.email,
    password: testData.user.password
  });

  let token = null;
  if (authResponse.success) {
    token = authResponse.data.token;
    console.log(`${colors.green}✅ Авторизация успешна${colors.reset}`);
  } else {
    // Try to register
    const registerResponse = await makeRequest('POST', '/auth/register', {
      email: testData.user.email,
      password: testData.user.password,
      firstName: 'Test',
      lastName: 'User'
    });
    
    if (registerResponse.success) {
      token = registerResponse.data.token;
      console.log(`${colors.green}✅ Регистрация успешна${colors.reset}`);
    } else {
      console.log(`${colors.yellow}⚠️  Не удалось авторизоваться, пропускаем защищенные тесты${colors.reset}`);
      return;
    }
  }

  // Test user preferences analysis
  const prefsResponse = await makeRequest('GET', '/ai/user-preferences', null, token);
  if (prefsResponse.success) {
    console.log(`${colors.green}✅ Анализ предпочтений работает${colors.reset}`);
    console.log(`   История бронирований: ${prefsResponse.data.data.analysis.bookingHistory}`);
  } else {
    console.log(`${colors.red}❌ Ошибка анализа предпочтений: ${prefsResponse.error.message}${colors.reset}`);
  }

  // Test dynamic pricing
  const pricingResponse = await makeRequest('POST', '/ai/dynamic-pricing', {
    propertyId: 'test-property-id',
    dates: testData.booking,
    basePrice: 5000
  }, token);

  if (pricingResponse.success) {
    console.log(`${colors.green}✅ Динамическое ценообразование работает${colors.reset}`);
    console.log(`   Оптимальная цена: ${pricingResponse.data.data.analysis.optimalPrice} RUB`);
  } else {
    console.log(`${colors.red}❌ Ошибка динамического ценообразования: ${pricingResponse.error.message}${colors.reset}`);
  }

  // Test personalized notifications
  const notifResponse = await makeRequest('GET', '/ai/notifications', null, token);
  if (notifResponse.success) {
    console.log(`${colors.green}✅ Персонализированные уведомления работают${colors.reset}`);
    console.log(`   Количество уведомлений: ${notifResponse.data.data.totalCount}`);
  } else {
    console.log(`${colors.red}❌ Ошибка уведомлений: ${notifResponse.error.message}${colors.reset}`);
  }

  // Test property description generation
  const descResponse = await makeRequest('POST', '/ai/generate-description', {
    propertyType: 'apartment',
    location: 'Москва, центр',
    amenities: ['wifi', 'kitchen', 'parking'],
    capacity: { guests: 4 },
    price: 5000,
    hostInfo: 'Опытный хост'
  }, token);

  if (descResponse.success) {
    console.log(`${colors.green}✅ Генерация описаний работает${colors.reset}`);
    console.log(`   Описание: ${descResponse.data.data.description.substring(0, 100)}...`);
  } else {
    console.log(`${colors.red}❌ Ошибка генерации описаний: ${descResponse.error.message}${colors.reset}`);
  }
}

// Main test function
async function runAllTests() {
  console.log(`${colors.bold}🧠 ЗАПУСК ТЕСТИРОВАНИЯ AI ФУНКЦИЙ ULTIBOOKING${colors.reset}`);
  console.log(`${colors.bold}================================================${colors.reset}\n`);

  // Test public functions
  await testChatbot();
  await testPricePrediction();
  await testRecommendations();
  await testMarketTrends();
  await testReviewAnalysis();
  await testSearchOptimization();

  console.log('\n' + '='.repeat(50) + '\n');

  // Test authenticated functions
  await testAuthenticatedFunctions();

  console.log(`\n${colors.bold}🎯 ТЕСТИРОВАНИЕ ЗАВЕРШЕНО${colors.reset}`);
  console.log(`${colors.bold}========================${colors.reset}`);
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(error => {
    console.error(`${colors.red}❌ Критическая ошибка: ${error.message}${colors.reset}`);
    process.exit(1);
  });
}

module.exports = {
  runAllTests,
  testChatbot,
  testPricePrediction,
  testRecommendations,
  testMarketTrends,
  testReviewAnalysis,
  testSearchOptimization,
  testAuthenticatedFunctions
}; 