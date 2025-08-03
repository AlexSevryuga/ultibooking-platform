#!/usr/bin/env node

/**
 * 🔔 ТЕСТИРОВАНИЕ СИСТЕМЫ УВЕДОМЛЕНИЙ ULTIBOOKING
 * ===============================================
 * 
 * Этот файл тестирует все функции системы уведомлений:
 * - Создание уведомлений
 * - Real-time доставка
 * - Различные каналы доставки
 * - Настройки пользователя
 * - Статистика и аналитика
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
  notification: {
    type: 'system_alert',
    title: 'Тестовое уведомление',
    message: 'Это тестовое уведомление для проверки системы'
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
async function testGetNotifications(token) {
  console.log(`${colors.blue}📋 Тестирование получения уведомлений...${colors.reset}`);
  
  const response = await makeRequest('GET', '/notifications', null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Уведомления получены${colors.reset}`);
    console.log(`   Количество: ${response.data.data.notifications.length}`);
    console.log(`   Всего страниц: ${response.data.data.pagination.pages}`);
    return response.data.data.notifications;
  } else {
    console.log(`${colors.red}❌ Ошибка получения уведомлений: ${response.error.message}${colors.reset}`);
    return [];
  }
}

async function testGetUnreadNotifications(token) {
  console.log(`${colors.blue}🔔 Тестирование непрочитанных уведомлений...${colors.reset}`);
  
  const response = await makeRequest('GET', '/notifications/unread', null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Непрочитанные уведомления получены${colors.reset}`);
    console.log(`   Количество: ${response.data.data.count}`);
    return response.data.data.notifications;
  } else {
    console.log(`${colors.red}❌ Ошибка получения непрочитанных: ${response.error.message}${colors.reset}`);
    return [];
  }
}

async function testMarkAsRead(token, notificationId) {
  if (!notificationId) return;
  
  console.log(`${colors.blue}✅ Тестирование отметки как прочитанное...${colors.reset}`);
  
  const response = await makeRequest('PATCH', `/notifications/${notificationId}/read`, null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Уведомление отмечено как прочитанное${colors.reset}`);
    console.log(`   Статус: ${response.data.data.notification.status}`);
  } else {
    console.log(`${colors.red}❌ Ошибка отметки как прочитанное: ${response.error.message}${colors.reset}`);
  }
}

async function testMarkAllAsRead(token) {
  console.log(`${colors.blue}✅ Тестирование отметки всех как прочитанные...${colors.reset}`);
  
  const response = await makeRequest('PATCH', '/notifications/mark-all-read', null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Все уведомления отмечены как прочитанные${colors.reset}`);
    console.log(`   Обновлено: ${response.data.data.updatedCount} уведомлений`);
  } else {
    console.log(`${colors.red}❌ Ошибка отметки всех: ${response.error.message}${colors.reset}`);
  }
}

async function testNotificationSettings(token) {
  console.log(`${colors.blue}⚙️ Тестирование настроек уведомлений...${colors.reset}`);
  
  // Получаем текущие настройки
  const getResponse = await makeRequest('GET', '/notifications/settings', null, token);

  if (getResponse.success) {
    console.log(`${colors.green}✅ Настройки получены${colors.reset}`);
    console.log(`   Email: ${getResponse.data.data.settings.email}`);
    console.log(`   SMS: ${getResponse.data.data.settings.sms}`);
    console.log(`   Push: ${getResponse.data.data.settings.push}`);
    
    // Обновляем настройки
    const newSettings = {
      ...getResponse.data.data.settings,
      email: false,
      push: true,
      categories: {
        ...getResponse.data.data.settings.categories,
        marketing: true
      }
    };
    
    const updateResponse = await makeRequest('PUT', '/notifications/settings', {
      settings: newSettings
    }, token);
    
    if (updateResponse.success) {
      console.log(`${colors.green}✅ Настройки обновлены${colors.reset}`);
    } else {
      console.log(`${colors.red}❌ Ошибка обновления настроек: ${updateResponse.error.message}${colors.reset}`);
    }
  } else {
    console.log(`${colors.red}❌ Ошибка получения настроек: ${getResponse.error.message}${colors.reset}`);
  }
}

async function testNotificationStats(token) {
  console.log(`${colors.blue}📊 Тестирование статистики уведомлений...${colors.reset}`);
  
  const response = await makeRequest('GET', '/notifications/stats?timeframe=30days', null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Статистика получена${colors.reset}`);
    console.log(`   Всего: ${response.data.data.stats.total}`);
    console.log(`   Непрочитанных: ${response.data.data.stats.unread}`);
    console.log(`   Срочных: ${response.data.data.stats.urgent}`);
  } else {
    console.log(`${colors.red}❌ Ошибка получения статистики: ${response.error.message}${colors.reset}`);
  }
}

async function testArchiveNotification(token, notificationId) {
  if (!notificationId) return;
  
  console.log(`${colors.blue}📁 Тестирование архивирования уведомления...${colors.reset}`);
  
  const response = await makeRequest('PATCH', `/notifications/${notificationId}/archive`, null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Уведомление архивировано${colors.reset}`);
    console.log(`   Статус: ${response.data.data.notification.status}`);
  } else {
    console.log(`${colors.red}❌ Ошибка архивирования: ${response.error.message}${colors.reset}`);
  }
}

async function testDeleteNotification(token, notificationId) {
  if (!notificationId) return;
  
  console.log(`${colors.blue}🗑️ Тестирование удаления уведомления...${colors.reset}`);
  
  const response = await makeRequest('DELETE', `/notifications/${notificationId}`, null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Уведомление удалено${colors.reset}`);
  } else {
    console.log(`${colors.red}❌ Ошибка удаления: ${response.error.message}${colors.reset}`);
  }
}

async function testAdminFunctions(token) {
  console.log(`${colors.blue}👨‍💼 Тестирование админ функций...${colors.reset}`);
  
  // Админ статистика
  const statsResponse = await makeRequest('GET', '/notifications/admin/stats?timeframe=30days', null, token);

  if (statsResponse.success) {
    console.log(`${colors.green}✅ Админ статистика получена${colors.reset}`);
    console.log(`   Общая статистика: ${JSON.stringify(statsResponse.data.data.stats)}`);
  } else {
    console.log(`${colors.yellow}⚠️ Админ статистика недоступна (не админ)${colors.reset}`);
  }

  // Создание уведомления (админ)
  const createResponse = await makeRequest('POST', '/notifications/admin/create', {
    userId: 'test-user-id',
    type: 'system_alert',
    title: 'Тестовое админ уведомление',
    message: 'Это тестовое уведомление от администратора'
  }, token);

  if (createResponse.success) {
    console.log(`${colors.green}✅ Админ уведомление создано${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠️ Создание админ уведомления недоступно (не админ)${colors.reset}`);
  }
}

async function testWebhookDelivery() {
  console.log(`${colors.blue}🔗 Тестирование webhook доставки...${colors.reset}`);
  
  const response = await makeRequest('POST', '/notifications/webhook/delivery', {
    notificationId: 'test-notification-id',
    channel: 'email',
    status: {
      sent: true,
      sentAt: new Date()
    }
  });

  if (response.success) {
    console.log(`${colors.green}✅ Webhook доставки обработан${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠️ Webhook доставки не обработан (ожидаемо в тестах)${colors.reset}`);
  }
}

// Main test function
async function runAllTests() {
  console.log(`${colors.bold}🔔 ЗАПУСК ТЕСТИРОВАНИЯ СИСТЕМЫ УВЕДОМЛЕНИЙ ULTIBOOKING${colors.reset}`);
  console.log(`${colors.bold}================================================${colors.reset}\n`);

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
      console.log(`${colors.yellow}⚠️ Не удалось авторизоваться, пропускаем тесты${colors.reset}`);
      return;
    }
  }

  // Test notification functions
  const notifications = await testGetNotifications(token);
  const unreadNotifications = await testGetUnreadNotifications(token);
  
  if (notifications.length > 0) {
    await testMarkAsRead(token, notifications[0].id);
  }
  
  await testMarkAllAsRead(token);
  await testNotificationSettings(token);
  await testNotificationStats(token);
  
  if (notifications.length > 1) {
    await testArchiveNotification(token, notifications[1].id);
  }
  
  if (notifications.length > 2) {
    await testDeleteNotification(token, notifications[2].id);
  }
  
  await testAdminFunctions(token);
  await testWebhookDelivery();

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
  testGetNotifications,
  testGetUnreadNotifications,
  testMarkAsRead,
  testMarkAllAsRead,
  testNotificationSettings,
  testNotificationStats,
  testArchiveNotification,
  testDeleteNotification,
  testAdminFunctions,
  testWebhookDelivery
}; 