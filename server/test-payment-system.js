#!/usr/bin/env node

/**
 * 💳 ТЕСТИРОВАНИЕ СИСТЕМЫ ПЛАТЕЖЕЙ ULTIBOOKING
 * ============================================
 * 
 * Этот файл тестирует все функции платежной системы:
 * - Создание платежей
 * - Криптовалютные платежи
 * - Традиционные платежи
 * - Возврат средств
 * - Статистика
 * - Webhook обработка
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
  booking: {
    id: 'test-booking-id',
    amount: 5000,
    currency: 'RUB'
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
async function testTraditionalPayment(token) {
  console.log(`${colors.blue}💳 Тестирование традиционного платежа...${colors.reset}`);
  
  const response = await makeRequest('POST', '/payments', {
    bookingId: testData.booking.id,
    paymentMethod: 'credit_card',
    amount: testData.booking.amount,
    currency: testData.booking.currency
  }, token);

  if (response.success) {
    console.log(`${colors.green}✅ Традиционный платеж создан${colors.reset}`);
    console.log(`   ID: ${response.data.data.payment.id}`);
    console.log(`   Сумма: ${response.data.data.payment.amount} ${response.data.data.payment.currency}`);
    console.log(`   Статус: ${response.data.data.payment.status}`);
    return response.data.data.payment.id;
  } else {
    console.log(`${colors.red}❌ Ошибка создания платежа: ${response.error.message}${colors.reset}`);
    return null;
  }
}

async function testCryptoPayment(token) {
  console.log(`${colors.blue}₿ Тестирование криптовалютного платежа...${colors.reset}`);
  
  const response = await makeRequest('POST', '/payments', {
    bookingId: testData.booking.id,
    paymentMethod: 'crypto_btc',
    amount: testData.booking.amount,
    currency: 'BTC'
  }, token);

  if (response.success) {
    console.log(`${colors.green}✅ Криптоплатеж создан${colors.reset}`);
    console.log(`   ID: ${response.data.data.payment.id}`);
    console.log(`   Кошелек: ${response.data.data.payment.cryptoDetails.walletAddress}`);
    console.log(`   Блокчейн: ${response.data.data.payment.cryptoDetails.blockchain}`);
    return response.data.data.payment.id;
  } else {
    console.log(`${colors.red}❌ Ошибка создания криптоплатежа: ${response.error.message}${colors.reset}`);
    return null;
  }
}

async function testCryptoConfirmation(token, paymentId) {
  if (!paymentId) return;
  
  console.log(`${colors.blue}🔍 Тестирование подтверждения криптоплатежа...${colors.reset}`);
  
  const response = await makeRequest('POST', `/payments/${paymentId}/confirm-crypto`, {
    transactionHash: '0x1234567890abcdef1234567890abcdef12345678'
  }, token);

  if (response.success) {
    console.log(`${colors.green}✅ Криптоплатеж подтвержден${colors.reset}`);
    console.log(`   Подтверждения: ${response.data.data.payment.confirmations}`);
    console.log(`   Статус: ${response.data.data.payment.status}`);
  } else {
    console.log(`${colors.red}❌ Ошибка подтверждения: ${response.error.message}${colors.reset}`);
  }
}

async function testPaymentHistory(token) {
  console.log(`${colors.blue}📋 Тестирование истории платежей...${colors.reset}`);
  
  const response = await makeRequest('GET', '/payments/user/history', null, token);

  if (response.success) {
    console.log(`${colors.green}✅ История платежей получена${colors.reset}`);
    console.log(`   Количество: ${response.data.data.payments.length}`);
    console.log(`   Всего страниц: ${response.data.data.pagination.pages}`);
  } else {
    console.log(`${colors.red}❌ Ошибка получения истории: ${response.error.message}${colors.reset}`);
  }
}

async function testPaymentStats(token) {
  console.log(`${colors.blue}📊 Тестирование статистики платежей...${colors.reset}`);
  
  const response = await makeRequest('GET', '/payments/user/stats?timeframe=30days', null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Статистика получена${colors.reset}`);
    console.log(`   Всего платежей: ${response.data.data.stats.totalPayments}`);
    console.log(`   Общая сумма: ${response.data.data.stats.totalAmount} RUB`);
    console.log(`   Криптоплатежи: ${response.data.data.stats.cryptoPayments}`);
  } else {
    console.log(`${colors.red}❌ Ошибка получения статистики: ${response.error.message}${colors.reset}`);
  }
}

async function testRefund(token, paymentId) {
  if (!paymentId) return;
  
  console.log(`${colors.blue}↩️ Тестирование возврата средств...${colors.reset}`);
  
  const response = await makeRequest('POST', `/payments/${paymentId}/refund`, {
    amount: 1000,
    reason: 'Тестовый возврат'
  }, token);

  if (response.success) {
    console.log(`${colors.green}✅ Возврат создан${colors.reset}`);
    console.log(`   Сумма возврата: ${response.data.data.refund.amount} RUB`);
    console.log(`   Причина: ${response.data.data.refund.reason}`);
  } else {
    console.log(`${colors.red}❌ Ошибка возврата: ${response.error.message}${colors.reset}`);
  }
}

async function testPaymentDetails(token, paymentId) {
  if (!paymentId) return;
  
  console.log(`${colors.blue}🔍 Тестирование деталей платежа...${colors.reset}`);
  
  const response = await makeRequest('GET', `/payments/${paymentId}`, null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Детали платежа получены${colors.reset}`);
    console.log(`   Сумма: ${response.data.data.payment.amount} ${response.data.data.payment.currency}`);
    console.log(`   Комиссии: ${JSON.stringify(response.data.data.payment.fees)}`);
    console.log(`   Статус: ${response.data.data.payment.status}`);
  } else {
    console.log(`${colors.red}❌ Ошибка получения деталей: ${response.error.message}${colors.reset}`);
  }
}

async function testAdminStats(token) {
  console.log(`${colors.blue}👨‍💼 Тестирование админ статистики...${colors.reset}`);
  
  const response = await makeRequest('GET', '/payments/admin/stats?timeframe=30days', null, token);

  if (response.success) {
    console.log(`${colors.green}✅ Админ статистика получена${colors.reset}`);
    console.log(`   Общая статистика: ${JSON.stringify(response.data.data.general)}`);
    console.log(`   Методы оплаты: ${response.data.data.paymentMethods.length}`);
    console.log(`   Статусы: ${response.data.data.statuses.length}`);
  } else {
    console.log(`${colors.red}❌ Ошибка получения админ статистики: ${response.error.message}${colors.reset}`);
  }
}

async function testWebhook() {
  console.log(`${colors.blue}🔗 Тестирование webhook обработки...${colors.reset}`);
  
  // Тестируем Stripe webhook
  const stripeWebhook = await makeRequest('POST', '/payments/webhook/stripe', {
    type: 'payment_intent.succeeded',
    data: {
      object: {
        id: 'pi_test_1234567890'
      }
    }
  });

  if (stripeWebhook.success) {
    console.log(`${colors.green}✅ Stripe webhook обработан${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠️ Stripe webhook не обработан (ожидаемо в тестах)${colors.reset}`);
  }

  // Тестируем крипто webhook
  const cryptoWebhook = await makeRequest('POST', '/payments/webhook/crypto', {
    transactionHash: '0x1234567890abcdef1234567890abcdef12345678',
    confirmations: 3
  });

  if (cryptoWebhook.success) {
    console.log(`${colors.green}✅ Крипто webhook обработан${colors.reset}`);
  } else {
    console.log(`${colors.yellow}⚠️ Крипто webhook не обработан (ожидаемо в тестах)${colors.reset}`);
  }
}

// Main test function
async function runAllTests() {
  console.log(`${colors.bold}💳 ЗАПУСК ТЕСТИРОВАНИЯ СИСТЕМЫ ПЛАТЕЖЕЙ ULTIBOOKING${colors.reset}`);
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

  // Test payment functions
  const traditionalPaymentId = await testTraditionalPayment(token);
  const cryptoPaymentId = await testCryptoPayment(token);
  
  await testPaymentDetails(token, traditionalPaymentId);
  await testCryptoConfirmation(token, cryptoPaymentId);
  await testPaymentHistory(token);
  await testPaymentStats(token);
  await testRefund(token, traditionalPaymentId);
  await testAdminStats(token);
  await testWebhook();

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
  testTraditionalPayment,
  testCryptoPayment,
  testCryptoConfirmation,
  testPaymentHistory,
  testPaymentStats,
  testRefund,
  testPaymentDetails,
  testAdminStats,
  testWebhook
}; 