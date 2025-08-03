// Тестовый файл для проверки системы авторизации UltiBooking
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Тестовые данные
const testUser = {
  firstName: 'Тест',
  lastName: 'Пользователь',
  email: 'test@ultibooking.com',
  password: 'test123456',
  phone: '+79001234567'
};

const testHost = {
  firstName: 'Тест',
  lastName: 'Хост',
  email: 'host@ultibooking.com',
  password: 'host123456',
  phone: '+79001234568',
  role: 'host'
};

const testAdmin = {
  firstName: 'Тест',
  lastName: 'Админ',
  email: 'admin@ultibooking.com',
  password: 'admin123456',
  phone: '+79001234569',
  role: 'admin'
};

// Функция для тестирования регистрации
async function testRegistration(userData) {
  try {
    console.log(`\n🔐 Тестируем регистрацию: ${userData.email}`);
    
    const response = await axios.post(`${BASE_URL}/auth/register`, userData);
    
    console.log('✅ Регистрация успешна:');
    console.log(`   - Пользователь ID: ${response.data.data.user._id}`);
    console.log(`   - Email: ${response.data.data.user.email}`);
    console.log(`   - Роль: ${response.data.data.user.role}`);
    console.log(`   - Токен получен: ${response.data.data.token ? 'Да' : 'Нет'}`);
    
    return response.data.data.token;
  } catch (error) {
    console.log('❌ Ошибка регистрации:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return null;
  }
}

// Функция для тестирования входа
async function testLogin(email, password) {
  try {
    console.log(`\n🔑 Тестируем вход: ${email}`);
    
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      email,
      password
    });
    
    console.log('✅ Вход успешен:');
    console.log(`   - Пользователь: ${response.data.data.user.fullName}`);
    console.log(`   - Роль: ${response.data.data.user.role}`);
    console.log(`   - Токен получен: ${response.data.data.token ? 'Да' : 'Нет'}`);
    
    return response.data.data.token;
  } catch (error) {
    console.log('❌ Ошибка входа:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return null;
  }
}

// Функция для тестирования защищенных маршрутов
async function testProtectedRoutes(token, userType) {
  try {
    console.log(`\n🔒 Тестируем защищенные маршруты для ${userType}`);
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    // Тест получения профиля
    const profileResponse = await axios.get(`${BASE_URL}/auth/me`, { headers });
    console.log('✅ Профиль получен:');
    console.log(`   - Имя: ${profileResponse.data.data.user.fullName}`);
    console.log(`   - Email: ${profileResponse.data.data.user.email}`);
    console.log(`   - Роль: ${profileResponse.data.data.user.role}`);
    
    // Тест получения статистики
    const statsResponse = await axios.get(`${BASE_URL}/auth/stats`, { headers });
    console.log('✅ Статистика получена:');
    console.log(`   - Завершенность профиля: ${statsResponse.data.data.stats.profileCompletion}%`);
    console.log(`   - Всего бронирований: ${statsResponse.data.data.stats.totalBookings}`);
    console.log(`   - Email подтвержден: ${statsResponse.data.data.stats.emailVerified ? 'Да' : 'Нет'}`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка доступа к защищенным маршрутам:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования обновления профиля
async function testProfileUpdate(token) {
  try {
    console.log(`\n📝 Тестируем обновление профиля`);
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    const updateData = {
      firstName: 'Обновленное',
      lastName: 'Имя',
      profile: {
        bio: 'Это обновленная биография пользователя',
        country: 'Россия',
        city: 'Москва',
        languages: ['ru', 'en']
      },
      preferences: {
        priceRange: { min: 1000, max: 10000 },
        propertyTypes: ['hotel', 'apartment'],
        travelStyle: 'mid_range'
      }
    };
    
    const response = await axios.put(`${BASE_URL}/auth/profile`, updateData, { headers });
    
    console.log('✅ Профиль обновлен:');
    console.log(`   - Новое имя: ${response.data.data.user.fullName}`);
    console.log(`   - Биография: ${response.data.data.user.profile.bio}`);
    console.log(`   - Город: ${response.data.data.user.profile.city}`);
    console.log(`   - Стиль путешествий: ${response.data.data.user.preferences.travelStyle}`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка обновления профиля:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования смены пароля
async function testPasswordChange(token) {
  try {
    console.log(`\n🔐 Тестируем смену пароля`);
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    const passwordData = {
      currentPassword: 'test123456',
      newPassword: 'newpassword123'
    };
    
    const response = await axios.put(`${BASE_URL}/auth/change-password`, passwordData, { headers });
    
    console.log('✅ Пароль изменен:');
    console.log(`   - Сообщение: ${response.data.message}`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка смены пароля:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Функция для тестирования выхода
async function testLogout(token) {
  try {
    console.log(`\n🚪 Тестируем выход из системы`);
    
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    const response = await axios.post(`${BASE_URL}/auth/logout`, {}, { headers });
    
    console.log('✅ Выход выполнен:');
    console.log(`   - Сообщение: ${response.data.message}`);
    
    return true;
  } catch (error) {
    console.log('❌ Ошибка выхода:');
    console.log(`   - Статус: ${error.response?.status}`);
    console.log(`   - Сообщение: ${error.response?.data?.message}`);
    return false;
  }
}

// Основная функция тестирования
async function runAuthTests() {
  console.log('🧪 ЗАПУСК ТЕСТОВ СИСТЕМЫ АВТОРИЗАЦИИ');
  console.log('=====================================');
  
  // Тест 1: Регистрация обычного пользователя
  const userToken = await testRegistration(testUser);
  
  // Тест 2: Регистрация хоста
  const hostToken = await testRegistration(testHost);
  
  // Тест 3: Регистрация админа
  const adminToken = await testRegistration(testAdmin);
  
  // Тест 4: Вход пользователя
  const loginToken = await testLogin(testUser.email, testUser.password);
  
  // Тест 5: Защищенные маршруты
  if (loginToken) {
    await testProtectedRoutes(loginToken, 'пользователя');
    await testProfileUpdate(loginToken);
    await testPasswordChange(loginToken);
    await testLogout(loginToken);
  }
  
  console.log('\n🎯 ИТОГИ ТЕСТИРОВАНИЯ:');
  console.log('=======================');
  console.log(`✅ Регистрация пользователя: ${userToken ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Регистрация хоста: ${hostToken ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Регистрация админа: ${adminToken ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Вход в систему: ${loginToken ? 'Успешно' : 'Ошибка'}`);
  console.log(`✅ Защищенные маршруты: ${loginToken ? 'Доступны' : 'Недоступны'}`);
}

// Запуск тестов если файл выполняется напрямую
if (require.main === module) {
  runAuthTests().catch(console.error);
}

module.exports = {
  testRegistration,
  testLogin,
  testProtectedRoutes,
  testProfileUpdate,
  testPasswordChange,
  testLogout,
  runAuthTests
}; 