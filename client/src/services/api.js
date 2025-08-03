import axios from 'axios';

// Базовый URL API
const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'production' 
    ? 'https://ultibooking-platform.vercel.app/api' 
    : 'http://localhost:5001/api');

// Создаем экземпляр axios с базовой конфигурацией
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерцептор для добавления токена авторизации
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Интерцептор для обработки ответов
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Токен истек, перенаправляем на страницу входа
      localStorage.removeItem('authToken');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// API методы для аутентификации
export const authAPI = {
  // Регистрация
  register: (userData) => api.post('/auth/register', userData),
  
  // Вход
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Выход
  logout: () => api.post('/auth/logout'),
  
  // Обновление токена
  refreshToken: () => api.post('/auth/refresh'),
  
  // Проверка токена
  verifyToken: () => api.get('/auth/verify'),
  
  // Восстановление пароля
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  
  // Сброс пароля
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
};

// API методы для пользователей
export const userAPI = {
  // Получение профиля пользователя
  getProfile: () => api.get('/users/profile'),
  
  // Обновление профиля
  updateProfile: (userData) => api.put('/users/profile', userData),
  
  // Загрузка аватара
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Получение статистики пользователя
  getStats: () => api.get('/users/stats'),
  
  // Получение истории бронирований
  getBookingHistory: (params) => api.get('/bookings/user', { params }),
  
  // Получение избранного
  getFavorites: () => api.get('/users/favorites'),
  
  // Добавление в избранное
  addToFavorites: (propertyId) => api.post('/users/favorites', { propertyId }),
  
  // Удаление из избранного
  removeFromFavorites: (propertyId) => api.delete(`/users/favorites/${propertyId}`),
};

// API методы для объектов недвижимости
export const propertiesAPI = {
  // Поиск объектов
  search: (params) => api.get('/properties', { params }),
  
  // Получение деталей объекта
  getDetails: (propertyId) => api.get(`/properties/${propertyId}`),
  
  // Получение отзывов объекта
  getReviews: (propertyId, params) => api.get(`/properties/${propertyId}/reviews`, { params }),
  
  // Добавление отзыва
  addReview: (propertyId, reviewData) => api.post(`/properties/${propertyId}/reviews`, reviewData),
  
  // Получение популярных объектов
  getPopular: () => api.get('/properties/popular'),
  
  // Получение рекомендуемых объектов
  getRecommended: () => api.get('/properties/recommended'),
  
  // Получение объектов по категориям
  getByCategory: (category) => api.get(`/properties/category/${category}`),
  
  // Получение цен и доступности
  getAvailability: (propertyId, params) => api.get(`/properties/${propertyId}/availability`, { params }),
};

// API методы для авиабилетов
export const flightsAPI = {
  // Поиск авиабилетов
  search: (params) => api.get('/flights/search', { params }),
  
  // Получение деталей рейса
  getDetails: (flightId) => api.get(`/flights/${flightId}`),
  
  // Получение популярных направлений
  getPopularRoutes: () => api.get('/flights/popular-routes'),
  
  // Получение цен по месяцам
  getPriceCalendar: (params) => api.get('/flights/price-calendar', { params }),
  
  // Получение аэропортов
  getAirports: (query) => api.get('/flights/airports', { params: { q: query } }),
};

// API методы для бронирований
export const bookingsAPI = {
  // Создание бронирования
  create: (bookingData) => api.post('/bookings', bookingData),
  
  // Получение списка бронирований
  getAll: (params) => api.get('/bookings', { params }),
  
  // Получение деталей бронирования
  getDetails: (bookingId) => api.get(`/bookings/${bookingId}`),
  
  // Отмена бронирования
  cancel: (bookingId) => api.post(`/bookings/${bookingId}/cancel`),
  
  // Изменение бронирования
  modify: (bookingId, changes) => api.put(`/bookings/${bookingId}`, changes),
  
  // Получение квитанции
  getReceipt: (bookingId) => api.get(`/bookings/${bookingId}/receipt`),
};

// API методы для платежей
export const paymentsAPI = {
  // Stripe платежи
  createPaymentIntent: (paymentData) => api.post('/payments/create-payment-intent', paymentData),
  
  // Подтверждение Stripe платежа
  confirmPayment: (paymentData) => api.post('/payments/confirm', paymentData),
  
  // Получение статуса платежа
  getStatus: (paymentId) => api.get(`/payments/${paymentId}/status`),
  
  // Возврат средств
  refund: (paymentId, reason) => api.post(`/payments/${paymentId}/refund`, { reason }),
  
  // Получение методов оплаты
  getMethods: () => api.get('/payments/methods'),
  
  // Крипто-платежи
  crypto: {
    create: (paymentData) => api.post('/payments/crypto/create', paymentData),
    check: (paymentId) => api.post('/payments/crypto/check', { paymentId }),
    getRate: (currency) => api.get(`/payments/crypto/rate/${currency}`),
  },
};

// API методы для AI
export const aiAPI = {
  // Получение AI рекомендаций
  getRecommendations: (params) => api.get('/ai/recommendations', { params }),
  
  // Персонализированные рекомендации
  getPersonalized: (userId) => api.get(`/ai/recommendations?userId=${userId}`),
  
  // Анализ предпочтений
  analyzePreferences: (userData) => api.post('/ai/analyze-preferences', userData),
};

// API методы для туристических сервисов
export const travelAPI = {
  // Авиабилеты
  searchFlights: (origin, destination, date, returnDate) => 
    api.get('/travel/flights/search', { params: { origin, destination, date, returnDate } }),
  
  searchFlightPlaces: (query) => 
    api.get('/travel/flights/places', { params: { query } }),
  
  // Отели
  searchHotels: (location, radius) => 
    api.get('/travel/hotels/search', { params: { location, radius } }),
  
  createBookingLink: (hotelData) => 
    api.post('/travel/hotels/booking-link', hotelData),
  
  // Места и достопримечательности
  searchPlaces: (query, location) => 
    api.get('/travel/places/search', { params: { query, location } }),
  
  getPlaceDetails: (placeId) => 
    api.get(`/travel/places/${placeId}`),
  
  // Погода
  getCurrentWeather: (city) => 
    api.get('/travel/weather/current', { params: { city } }),
  
  getWeatherForecast: (city, days) => 
    api.get('/travel/weather/forecast', { params: { city, days } }),
  
  // Валюты
  getExchangeRates: (base) => 
    api.get('/travel/currency/rates', { params: { base } }),
  
  convertCurrency: (from, to, amount) => 
    api.post('/travel/currency/convert', { from, to, amount }),
  
  // Туры и экскурсии
  searchTours: (destination, startDate, endDate) => 
    api.get('/travel/tours/search', { params: { destination, startDate, endDate } }),
  
  getTourDetails: (tourId) => 
    api.get(`/travel/tours/${tourId}`),
  
  // Аренда авто
  createRentalLink: (rentalData) => 
    api.post('/travel/cars/rental-link', rentalData),
  
  // Комплексный поиск
  complexSearch: (searchData) => 
    api.post('/travel/travel/search', searchData),
};

// API методы для уведомлений
export const notificationsAPI = {
  // Получение уведомлений
  getAll: (params) => api.get('/notifications', { params }),
  
  // Отметить как прочитанное
  markAsRead: (notificationId) => api.put(`/notifications/${notificationId}/read`),
  
  // Отметить все как прочитанные
  markAllAsRead: () => api.put('/notifications/read-all'),
  
  // Удалить уведомление
  delete: (notificationId) => api.delete(`/notifications/${notificationId}`),
  
  // Настройки уведомлений
  getSettings: () => api.get('/notifications/settings'),
  updateSettings: (settings) => api.put('/notifications/settings', settings),
  
  // Подписка на push-уведомления
  subscribe: (subscription) => api.post('/notifications/subscribe', subscription),
  unsubscribe: () => api.post('/notifications/unsubscribe'),
};

// API методы для рекомендаций
export const recommendationsAPI = {
  // Получение персональных рекомендаций
  getPersonal: () => api.get('/recommendations/personal'),
  
  // Получение рекомендаций по местоположению
  getByLocation: (location) => api.get('/recommendations/location', { params: { location } }),
  
  // Получение рекомендаций по бюджету
  getByBudget: (minPrice, maxPrice) => api.get('/recommendations/budget', { params: { minPrice, maxPrice } }),
  
  // Получение сезонных рекомендаций
  getSeasonal: () => api.get('/recommendations/seasonal'),
};

// API методы для поиска
export const searchAPI = {
  // Умный поиск
  smart: (query, params) => api.get('/search/smart', { params: { q: query, ...params } }),
  
  // Автодополнение
  autocomplete: (query) => api.get('/search/autocomplete', { params: { q: query } }),
  
  // Поиск по геолокации
  nearby: (lat, lng, radius) => api.get('/search/nearby', { params: { lat, lng, radius } }),
  
  // Поиск по фильтрам
  advanced: (filters) => api.post('/search/advanced', filters),
};

// API методы для аналитики
export const analyticsAPI = {
  // Отправка события
  track: (event, data) => api.post('/analytics/track', { event, data }),
  
  // Получение статистики
  getStats: (params) => api.get('/analytics/stats', { params }),
  
  // Получение трендов
  getTrends: () => api.get('/analytics/trends'),
};

// Утилиты для работы с API
export const apiUtils = {
  // Обработка ошибок
  handleError: (error) => {
    if (error.response) {
      // Сервер ответил с ошибкой
      const { status, data } = error.response;
      switch (status) {
        case 400:
          return { type: 'validation', message: data.message || 'Неверные данные' };
        case 401:
          return { type: 'auth', message: 'Необходима авторизация' };
        case 403:
          return { type: 'permission', message: 'Доступ запрещен' };
        case 404:
          return { type: 'not_found', message: 'Ресурс не найден' };
        case 500:
          return { type: 'server', message: 'Ошибка сервера' };
        default:
          return { type: 'unknown', message: 'Неизвестная ошибка' };
      }
    } else if (error.request) {
      // Запрос был отправлен, но ответ не получен
      return { type: 'network', message: 'Нет подключения к интернету' };
    } else {
      // Ошибка при настройке запроса
      return { type: 'request', message: 'Ошибка запроса' };
    }
  },

  // Проверка онлайн статуса
  isOnline: () => navigator.onLine,

  // Retry механизм
  retry: async (fn, retries = 3, delay = 1000) => {
    try {
      return await fn();
    } catch (error) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return apiUtils.retry(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  },
};

export default api; 