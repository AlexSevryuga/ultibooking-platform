import { authAPI, propertiesAPI, notificationsAPI } from '../services/api';

export const testAPI = async () => {
  console.log('🧪 Начинаем тестирование API...');
  
  try {
    // Тест 1: Health Check
    console.log('1️⃣ Тестируем Health Check...');
    const healthResponse = await fetch('http://localhost:5001/health');
    const healthData = await healthResponse.json();
    console.log('✅ Health Check:', healthData);

    // Тест 2: Получение объектов
    console.log('2️⃣ Тестируем получение объектов...');
    const propertiesResponse = await propertiesAPI.search();
    console.log('✅ Properties:', propertiesResponse.data);

    // Тест 3: Получение уведомлений
    console.log('3️⃣ Тестируем получение уведомлений...');
    const notificationsResponse = await notificationsAPI.getAll();
    console.log('✅ Notifications:', notificationsResponse.data);

    // Тест 4: Аутентификация
    console.log('4️⃣ Тестируем аутентификацию...');
    const loginResponse = await authAPI.login({
      email: 'test@example.com',
      password: 'test123'
    });
    console.log('✅ Login:', loginResponse.data);

    // Тест 5: Регистрация
    console.log('5️⃣ Тестируем регистрацию...');
    const registerResponse = await authAPI.register({
      firstName: 'Тест',
      lastName: 'Пользователь',
      email: 'test2@example.com',
      password: 'test123'
    });
    console.log('✅ Register:', registerResponse.data);

    console.log('🎉 Все тесты API прошли успешно!');
    return { success: true, message: 'Все тесты прошли успешно' };
    
  } catch (error) {
    console.error('❌ Ошибка в тестировании API:', error);
    return { success: false, error: error.message };
  }
};

// Функция для тестирования в браузере
export const runAPITests = () => {
  console.log('🚀 Запускаем тесты API...');
  testAPI().then(result => {
    if (result.success) {
      console.log('✅ Тесты завершены успешно');
    } else {
      console.error('❌ Тесты завершены с ошибками:', result.error);
    }
  });
}; 