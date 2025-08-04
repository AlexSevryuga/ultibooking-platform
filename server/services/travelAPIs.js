const axios = require('axios');
const NodeCache = require('node-cache');

// Кэш для API ответов (5 минут)
const cache = new NodeCache({ stdTTL: 300 });

class TravelAPIService {
  constructor() {
    this.amadeusToken = null;
    this.tokenExpiry = null;
  }

  // ===== AMADEUS API =====
  async getAmadeusToken() {
    if (this.amadeusToken && this.tokenExpiry > Date.now()) {
      return this.amadeusToken;
    }

    try {
      const response = await axios.post('https://test.api.amadeus.com/v1/security/oauth2/token', 
        'grant_type=client_credentials&client_id=' + process.env.AMADEUS_API_KEY + '&client_secret=' + process.env.AMADEUS_API_SECRET,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      this.amadeusToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
      
      return this.amadeusToken;
    } catch (error) {
      console.error('Ошибка получения токена Amadeus:', error.message);
      return null;
    }
  }

  async searchAmadeusHotels(cityCode, checkIn, checkOut, adults = 1) {
    const cacheKey = `amadeus_hotels_${cityCode}_${checkIn}_${checkOut}_${adults}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const token = await this.getAmadeusToken();
      if (!token) throw new Error('Не удалось получить токен Amadeus');

      const response = await axios.get('https://test.api.amadeus.com/v2/shopping/hotel-offers', {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: {
          cityCode,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          adults,
          max: 20
        }
      });

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Ошибка поиска отелей Amadeus:', error.message);
      return { error: 'Ошибка поиска отелей' };
    }
  }

  async searchAmadeusFlights(origin, destination, departureDate, adults = 1) {
    const cacheKey = `amadeus_flights_${origin}_${destination}_${departureDate}_${adults}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const token = await this.getAmadeusToken();
      if (!token) throw new Error('Не удалось получить токен Amadeus');

      const response = await axios.get('https://test.api.amadeus.com/v2/shopping/flight-offers', {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: {
          originLocationCode: origin,
          destinationLocationCode: destination,
          departureDate,
          adults,
          max: 20
        }
      });

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Ошибка поиска авиабилетов Amadeus:', error.message);
      return { error: 'Ошибка поиска авиабилетов' };
    }
  }

  // ===== SKYSCANNER API =====
  async searchSkyscannerFlights(from, to, date) {
    const cacheKey = `skyscanner_${from}_${to}_${date}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.post(
        'https://partners.api.skyscanner.net/apiservices/v3/flights/live/search/create',
        {
          query: {
            market: 'RU',
            locale: 'ru-RU',
            currency: 'RUB',
            queryLegs: [{
              originPlaceId: from,
              destinationPlaceId: to,
              date: date
            }]
          }
        },
        {
          headers: {
            'x-api-key': process.env.SKYSCANNER_API_KEY,
            'Content-Type': 'application/json'
          }
        }
      );

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Ошибка поиска авиабилетов Skyscanner:', error.message);
      return { error: 'Ошибка поиска авиабилетов' };
    }
  }

  // ===== OPENWEATHERMAP API =====
  async getWeather(city) {
    const cacheKey = `weather_${city}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
        params: {
          q: city,
          appid: process.env.OPENWEATHER_API_KEY,
          units: 'metric',
          lang: 'ru'
        }
      });

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Ошибка получения погоды:', error.message);
      return { error: 'Ошибка получения погоды' };
    }
  }

  // ===== OPENTRIPMAP API =====
  async getPlaces(city) {
    const cacheKey = `places_${city}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get('https://api.opentripmap.com/0.1/en/places/autosuggest', {
        params: {
          name: city,
          apikey: process.env.OPENTRIPMAP_API_KEY,
          format: 'json'
        }
      });

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Ошибка получения мест:', error.message);
      return { error: 'Ошибка получения мест' };
    }
  }

  // ===== GOOGLE MAPS API =====
  async getPlaceDetails(placeId) {
    const cacheKey = `place_details_${placeId}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get('https://maps.googleapis.com/maps/api/place/details/json', {
        params: {
          place_id: placeId,
          key: process.env.GOOGLE_MAPS_API_KEY,
          language: 'ru'
        }
      });

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Ошибка получения деталей места:', error.message);
      return { error: 'Ошибка получения деталей места' };
    }
  }

  // ===== VIATOR API =====
  async searchViatorTours(destinationId) {
    const cacheKey = `viator_tours_${destinationId}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get(`https://api.viator.com/v1/tours`, {
        headers: {
          'exp-api-key': process.env.VIATOR_API_KEY
        },
        params: {
          destId: destinationId,
          topX: '1-20'
        }
      });

      const result = response.data;
      cache.set(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Ошибка поиска туров Viator:', error.message);
      return { error: 'Ошибка поиска туров' };
    }
  }

  // ===== COINBASE COMMERCE API =====
  async createCryptoPayment(amount, currency = 'USD') {
    try {
      const response = await axios.post('https://api.commerce.coinbase.com/charges', {
        name: 'UltiBooking - Бронирование',
        description: 'Оплата туристических услуг',
        local_price: {
          amount: amount.toString(),
          currency: currency
        },
        pricing_type: 'fixed_price'
      }, {
        headers: {
          'X-CC-Api-Key': process.env.COINBASE_API_KEY,
          'X-CC-Version': '2018-03-22',
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Ошибка создания крипто-платежа:', error.message);
      return { error: 'Ошибка создания платежа' };
    }
  }

  // ===== МОК ДАННЫЕ (если API недоступны) =====
  getMockHotels() {
    return {
      data: [
        {
          id: '1',
          name: 'Люкс отель в центре Москвы',
          location: 'Москва, центр',
          price: 8500,
          rating: 4.8,
          reviews: 127,
          image: 'https://via.placeholder.com/400x300/667eea/ffffff?text=Отель+1',
          amenities: ['WiFi', 'Бассейн', 'Спа', 'Ресторан'],
          description: 'Современный отель с видом на Кремль'
        },
        {
          id: '2',
          name: 'Уютная квартира в Санкт-Петербурге',
          location: 'Санкт-Петербург, центр',
          price: 6500,
          rating: 4.6,
          reviews: 89,
          image: 'https://via.placeholder.com/400x300/764ba2/ffffff?text=Отель+2',
          amenities: ['WiFi', 'Кухня', 'Балкон', 'Парковка'],
          description: 'Квартира в историческом центре'
        }
      ]
    };
  }

  getMockFlights() {
    return {
      data: [
        {
          id: '1',
          airline: 'Аэрофлот',
          flightNumber: 'SU-1234',
          from: 'Москва (SVO)',
          to: 'Санкт-Петербург (LED)',
          departure: '10:30',
          arrival: '11:45',
          duration: '1ч 15м',
          price: 8500,
          stops: 0,
          aircraft: 'Boeing 737',
          class: 'Эконом'
        },
        {
          id: '2',
          airline: 'S7 Airlines',
          flightNumber: 'S7-5678',
          from: 'Москва (DME)',
          to: 'Сочи (AER)',
          departure: '14:20',
          arrival: '16:35',
          duration: '2ч 15м',
          price: 12500,
          stops: 0,
          aircraft: 'Airbus A320',
          class: 'Эконом'
        }
      ]
    };
  }

  getMockTours() {
    return {
      data: [
        {
          id: '1',
          name: 'Экскурсия по Красной площади',
          location: 'Москва, центр',
          price: 2500,
          rating: 4.8,
          reviews: 156,
          duration: '2 часа',
          groupSize: 'До 15 человек',
          image: 'https://via.placeholder.com/400x300/667eea/ffffff?text=Экскурсия+1',
          description: 'Увлекательная прогулка по главной площади страны',
          highlights: ['История', 'Архитектура', 'Фотосессия']
        },
        {
          id: '2',
          name: 'Петергоф - дворцы и фонтаны',
          location: 'Санкт-Петербург',
          price: 4500,
          rating: 4.9,
          reviews: 203,
          duration: '6 часов',
          groupSize: 'До 12 человек',
          image: 'https://via.placeholder.com/400x300/764ba2/ffffff?text=Петергоф',
          description: 'Посещение знаменитых дворцов и парков',
          highlights: ['Дворцы', 'Фонтаны', 'Парки']
        }
      ]
    };
  }

  // ===== УНИВЕРСАЛЬНЫЕ МЕТОДЫ =====
  async searchHotels(city, checkIn, checkOut, adults = 1) {
    // Сначала пробуем реальный API
    if (process.env.AMADEUS_API_KEY) {
      const result = await this.searchAmadeusHotels(city, checkIn, checkOut, adults);
      if (!result.error) return result;
    }

    // Если API недоступен, возвращаем мок данные
    return this.getMockHotels();
  }

  async searchFlights(from, to, date) {
    // Сначала пробуем реальный API
    if (process.env.AMADEUS_API_KEY) {
      const result = await this.searchAmadeusFlights(from, to, date);
      if (!result.error) return result;
    }

    // Если API недоступен, возвращаем мок данные
    return this.getMockFlights();
  }

  async searchTours(destination) {
    // Сначала пробуем реальный API
    if (process.env.VIATOR_API_KEY) {
      const result = await this.searchViatorTours(destination);
      if (!result.error) return result;
    }

    // Если API недоступен, возвращаем мок данные
    return this.getMockTours();
  }

  // ===== УТИЛИТЫ =====
  clearCache() {
    cache.flushAll();
    console.log('Кэш очищен');
  }

  getCacheStats() {
    return cache.getStats();
  }
}

module.exports = new TravelAPIService(); 