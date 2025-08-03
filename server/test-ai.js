// Тестовый файл для проверки AI функций UltiBooking
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Тестовые данные для AI функций
const testPricePrediction = {
  location: 'Москва',
  propertyType: 'apartment',
  guests: 3,
  checkIn: '2025-01-15',
  checkOut: '2025-01-20',
  amenities: ['wifi', 'air_conditioning', 'kitchen', 'parking']
};

const testReviews = [
  {
    rating: 5,
    text: 'Отличный отель! Очень чистые номера, дружелюбный персонал. Расположение идеальное - рядом с метро и центром города.'
  },
  {
    rating: 4,
    text: 'Хороший отель, но немного шумно по ночам. Завтрак отличный, номера комфортные.'
  },
  {
    rating: 3,
    text: 'Средний отель. Номера чистые, но мебель немного устарела. Персонал вежливый.'
  },
  {
    rating: 5,
    text: 'Превосходно! Современный дизайн, все удобства на высоте. Обязательно вернемся снова.'
  },
  {
    rating: 2,
    text: 'Не понравилось. Грязно, шумно, персонал невнимательный. Не рекомендую.'
  }
];

const testPropertyDescription = {
  propertyType: 'villa',
  location: 'Сочи, Красная Поляна',
  amenities: ['pool', 'spa', 'gym', 'restaurant', 'mountain_view', 'fireplace'],
  capacity: { guests: 6 },
  price: 15000,
  hostInfo: 'Александр - опытный хост с 5-летним стажем'
};

// Функция для тестирования предсказания цен
async function testPricePrediction() {
  try {
    console.log('\n💰 Тестируем AI предсказание цен...');
    
    const response = await axios.post(`${BASE_URL}/ai/predict-price`, testPricePrediction);
    
    console.log('✅ Предсказание цен успешно:');
    console.log(`   - Предсказанная цена: ${response.data.data.prediction.predictedPrice} RUB`);
    console.log(`   - Диапазон: ${response.data.data.prediction.priceRange.min} - ${response.data.data.prediction.priceRange.max} RUB`);
    console.log(`   - Уверенность: ${response.data.data.prediction.confidence}%`);
    console.log(`   - AI анализ: ${response.data.data.prediction.aiPowered ? 'Да' : 'Нет'}`);
    console.log(`   - Факторы: ${response.data.data.prediction.factors.length}`);
    console.log(`   - Рекомендации: ${response.data.data.prediction.recommendations.length}`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка предсказания цен:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования анализа отзывов
async function testReviewAnalysis() {
  try {
    console.log('\n📊 Тестируем AI анализ отзывов...');
    
    const response = await axios.post(`${BASE_URL}/ai/analyze-reviews`, {
      propertyId: 'test-property-123',
      reviews: testReviews
    });
    
    console.log('✅ Анализ отзывов успешен:');
    console.log(`   - Всего отзывов: ${response.data.data.analysis.totalReviews}`);
    console.log(`   - Средний рейтинг: ${response.data.data.analysis.averageRating.toFixed(1)}/5`);
    console.log(`   - Позитивные: ${response.data.data.analysis.sentiment.positive}%`);
    console.log(`   - Нейтральные: ${response.data.data.analysis.sentiment.neutral}%`);
    console.log(`   - Негативные: ${response.data.data.analysis.sentiment.negative}%`);
    console.log(`   - AI анализ: ${response.data.data.analysis.aiPowered ? 'Да' : 'Нет'}`);
    console.log(`   - Инсайты: ${response.data.data.analysis.insights.length}`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка анализа отзывов:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования генерации описаний
async function testDescriptionGeneration() {
  try {
    console.log('\n📝 Тестируем AI генерацию описаний...');
    
    const response = await axios.post(`${BASE_URL}/ai/generate-description`, testPropertyDescription);
    
    console.log('✅ Генерация описания успешна:');
    console.log(`   - AI генерация: ${response.data.data.aiGenerated ? 'Да' : 'Нет'}`);
    console.log(`   - AI питание: ${response.data.data.aiPowered ? 'Да' : 'Нет'}`);
    console.log(`   - Время генерации: ${response.data.data.generatedAt}`);
    console.log(`   - Длина описания: ${response.data.data.description.length} символов`);
    console.log(`   - Описание: ${response.data.data.description.substring(0, 100)}...`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка генерации описания:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования персонализированных рекомендаций
async function testPersonalizedRecommendations() {
  try {
    console.log('\n🎯 Тестируем AI персонализированные рекомендации...');
    
    const response = await axios.get(`${BASE_URL}/ai/recommendations`, {
      params: {
        location: 'Москва',
        budget: 8000,
        guests: 2,
        preferences: JSON.stringify({
          propertyTypes: ['apartment', 'hotel'],
          amenities: ['wifi', 'parking'],
          travelStyle: 'mid_range'
        })
      }
    });
    
    console.log('✅ Персонализированные рекомендации успешны:');
    console.log(`   - Найдено объектов: ${response.data.data.totalFound}`);
    console.log(`   - Рекомендаций: ${response.data.data.recommendations.length}`);
    console.log(`   - AI питание: ${response.data.data.aiPowered ? 'Да' : 'Нет'}`);
    console.log(`   - Сообщение: ${response.data.data.message}`);
    
    if (response.data.data.recommendations.length > 0) {
      const topRecommendation = response.data.data.recommendations[0];
      console.log(`   - Топ рекомендация: ${topRecommendation.title || 'Название не указано'}`);
      console.log(`   - AI оценка: ${topRecommendation.aiScore || 'N/A'}`);
    }
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка персонализированных рекомендаций:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования AI чат-бота
async function testChatbot() {
  try {
    console.log('\n🤖 Тестируем AI чат-бот...');
    
    const response = await axios.post(`${BASE_URL}/ai/chatbot`, {
      message: 'Как забронировать отель в Москве?',
      context: 'booking_help'
    });
    
    console.log('✅ AI чат-бот работает:');
    console.log(`   - Ответ получен: ${response.data.data.response ? 'Да' : 'Нет'}`);
    console.log(`   - Контекст: ${response.data.data.context}`);
    console.log(`   - Время ответа: ${response.data.data.timestamp}`);
    console.log(`   - Ответ: ${response.data.data.response.substring(0, 100)}...`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка AI чат-бота:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования анализа предпочтений пользователя
async function testUserPreferencesAnalysis() {
  try {
    console.log('\n🧠 Тестируем AI анализ предпочтений пользователя...');
    
    const response = await axios.get(`${BASE_URL}/ai/analyze-preferences`, {
      headers: {
        'Authorization': 'Bearer test-token'
      }
    });
    
    console.log('✅ Анализ предпочтений успешен:');
    console.log(`   - История бронирований: ${response.data.data.analysis.bookingHistory}`);
    console.log(`   - Предпочтения проанализированы: ${Object.keys(response.data.data.analysis.preferences).length > 0 ? 'Да' : 'Нет'}`);
    console.log(`   - Рекомендации: ${response.data.data.analysis.recommendations.length}`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка анализа предпочтений:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Основная функция тестирования
async function runAITests() {
  console.log('🧪 ЗАПУСК ТЕСТОВ AI ФУНКЦИЙ');
  console.log('============================');
  
  const results = {
    pricePrediction: await testPricePrediction(),
    reviewAnalysis: await testReviewAnalysis(),
    descriptionGeneration: await testDescriptionGeneration(),
    personalizedRecommendations: await testPersonalizedRecommendations(),
    chatbot: await testChatbot(),
    userPreferencesAnalysis: await testUserPreferencesAnalysis()
  };
  
  console.log('\n🎯 ИТОГИ ТЕСТИРОВАНИЯ AI:');
  console.log('============================');
  console.log(`✅ Предсказание цен: ${results.pricePrediction ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Анализ отзывов: ${results.reviewAnalysis ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Генерация описаний: ${results.descriptionGeneration ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Персонализированные рекомендации: ${results.personalizedRecommendations ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ AI чат-бот: ${results.chatbot ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Анализ предпочтений: ${results.userPreferencesAnalysis ? 'Успешно' : 'Ошибка'}`);
  
  const successCount = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n📊 РЕЗУЛЬТАТ: ${successCount}/${totalTests} тестов прошли успешно`);
  
  if (successCount === totalTests) {
    console.log('🎉 ВСЕ AI ФУНКЦИИ РАБОТАЮТ ОТЛИЧНО!');
  } else {
    console.log('⚠️ Некоторые AI функции требуют доработки');
  }
}

// Запуск тестов если файл выполняется напрямую
if (require.main === module) {
  runAITests().catch(console.error);
}

module.exports = {
  testPricePrediction,
  testReviewAnalysis,
  testDescriptionGeneration,
  testPersonalizedRecommendations,
  testChatbot,
  testUserPreferencesAnalysis,
  runAITests
}; 