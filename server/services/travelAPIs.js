const axios = require('axios');

// Конфигурация API ключей
const API_KEYS = {
  SKYSCANNER: process.env.SKYSCANNER_API_KEY || 'your_skyscanner_key',
  GOOGLE_PLACES: process.env.GOOGLE_PLACES_API_KEY || 'your_google_places_key',
  OPENWEATHER: process.env.OPENWEATHER_API_KEY || 'your_openweather_key',
  CURRENCY: process.env.CURRENCY_API_KEY || 'your_currency_key',
  BOOKING: process.env.BOOKING_AFFILIATE_ID || 'your_booking_affiliate_id',
  VIATOR: process.env.VIATOR_API_KEY || 'your_viator_key',
  RENTALCARS: process.env.RENTALCARS_AFFILIATE_ID || 'your_rentalcars_affiliate_id'
};

// Базовые URL для API
const API_URLS = {
  SKYSCANNER: 'https://partners.api.skyscanner.net/apiservices/v3',
  GOOGLE_PLACES: 'https://maps.googleapis.com/maps/api/place',
  OPENWEATHER: 'https://api.openweathermap.org/data/2.5',
  CURRENCY: 'https://api.exchangeratesapi.io/v1',
  BOOKING: 'https://distribution-xml.booking.com/2.4/json',
  VIATOR: 'https://api.viator.com/v1',
  RENTALCARS: 'https://www.rentalcars.com/affiliate'
};

// Класс для работы с Skyscanner API
class SkyscannerAPI {
  constructor() {
    this.baseURL = API_URLS.SKYSCANNER;
    this.apiKey = API_KEYS.SKYSCANNER;
  }

  // Поиск авиабилетов
  async searchFlights(origin, destination, date, returnDate = null) {
    try {
      const params = {
        originSkyId: origin,
        destinationSkyId: destination,
        date: date,
        returnDate: returnDate,
        adults: 1,
        children: 0,
        infants: 0,
        cabinClass: 'economy',
        currency: 'RUB',
        locale: 'ru-RU'
      };

      const response = await axios.get(`${this.baseURL}/flights/live/search/create`, {
        params,
        headers: {
          'x-api-key': this.apiKey
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Skyscanner API Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Получение списка мест
  async getPlaces(query) {
    try {
      const response = await axios.get(`${this.baseURL}/autosuggest/flights`, {
        params: {
          query,
          locale: 'ru-RU'
        },
        headers: {
          'x-api-key': this.apiKey
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Skyscanner Places Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Класс для работы с Google Places API
class GooglePlacesAPI {
  constructor() {
    this.baseURL = API_URLS.GOOGLE_PLACES;
    this.apiKey = API_KEYS.GOOGLE_PLACES;
  }

  // Поиск мест
  async searchPlaces(query, location = null) {
    try {
      const params = {
        query,
        key: this.apiKey,
        language: 'ru'
      };

      if (location) {
        params.location = location;
        params.radius = 50000; // 50km
      }

      const response = await axios.get(`${this.baseURL}/textsearch/json`, { params });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Google Places API Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Получение деталей места
  async getPlaceDetails(placeId) {
    try {
      const response = await axios.get(`${this.baseURL}/details/json`, {
        params: {
          place_id: placeId,
          key: this.apiKey,
          language: 'ru',
          fields: 'name,formatted_address,geometry,photos,rating,reviews,types,website,formatted_phone_number'
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Google Places Details Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Поиск отелей рядом
  async searchNearbyHotels(location, radius = 5000) {
    try {
      const response = await axios.get(`${this.baseURL}/nearbysearch/json`, {
        params: {
          location,
          radius,
          type: 'lodging',
          key: this.apiKey,
          language: 'ru'
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Google Places Hotels Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Класс для работы с OpenWeatherMap API
class WeatherAPI {
  constructor() {
    this.baseURL = API_URLS.OPENWEATHER;
    this.apiKey = API_KEYS.OPENWEATHER;
  }

  // Получение текущей погоды
  async getCurrentWeather(city) {
    try {
      const response = await axios.get(`${this.baseURL}/weather`, {
        params: {
          q: city,
          appid: this.apiKey,
          units: 'metric',
          lang: 'ru'
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Weather API Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Получение прогноза погоды
  async getWeatherForecast(city, days = 5) {
    try {
      const response = await axios.get(`${this.baseURL}/forecast`, {
        params: {
          q: city,
          appid: this.apiKey,
          units: 'metric',
          lang: 'ru',
          cnt: days
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Weather Forecast Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Класс для работы с Currency API
class CurrencyAPI {
  constructor() {
    this.baseURL = API_URLS.CURRENCY;
    this.apiKey = API_KEYS.CURRENCY;
  }

  // Получение курсов валют
  async getExchangeRates(base = 'RUB') {
    try {
      const response = await axios.get(`${this.baseURL}/latest`, {
        params: {
          base,
          access_key: this.apiKey
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Currency API Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Конвертация валют
  async convertCurrency(from, to, amount) {
    try {
      const response = await axios.get(`${this.baseURL}/convert`, {
        params: {
          from,
          to,
          amount,
          access_key: this.apiKey
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Currency Convert Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Класс для работы с Booking.com (аффилиатные ссылки)
class BookingAPI {
  constructor() {
    this.affiliateId = API_KEYS.BOOKING;
  }

  // Создание аффилиатной ссылки для отеля
  createHotelLink(hotelId, checkIn, checkOut, guests = 1) {
    const baseUrl = 'https://www.booking.com/hotel/';
    const params = new URLSearchParams({
      aid: this.affiliateId,
      checkin: checkIn,
      checkout: checkOut,
      guests: guests,
      lang: 'ru'
    });

    return `${baseUrl}${hotelId}.html?${params.toString()}`;
  }

  // Создание аффилиатной ссылки для поиска
  createSearchLink(destination, checkIn, checkOut, guests = 1) {
    const baseUrl = 'https://www.booking.com/searchresults.html';
    const params = new URLSearchParams({
      aid: this.affiliateId,
      ss: destination,
      checkin: checkIn,
      checkout: checkOut,
      guests: guests,
      lang: 'ru'
    });

    return `${baseUrl}?${params.toString()}`;
  }
}

// Класс для работы с Viator API
class ViatorAPI {
  constructor() {
    this.baseURL = API_URLS.VIATOR;
    this.apiKey = API_KEYS.VIATOR;
  }

  // Поиск туров и экскурсий
  async searchTours(destination, startDate, endDate) {
    try {
      const response = await axios.get(`${this.baseURL}/tours`, {
        params: {
          destId: destination,
          startDate,
          endDate,
          count: 20,
          currencyCode: 'RUB',
          catId: 0,
          subCatId: 0,
          dealOption: 0
        },
        headers: {
          'exp-api-key': this.apiKey
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Viator API Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Получение деталей тура
  async getTourDetails(tourId) {
    try {
      const response = await axios.get(`${this.baseURL}/tours/${tourId}`, {
        headers: {
          'exp-api-key': this.apiKey
        }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Viator Tour Details Error:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Класс для работы с Rentalcars API
class RentalCarsAPI {
  constructor() {
    this.affiliateId = API_KEYS.RENTALCARS;
  }

  // Создание аффилиатной ссылки для аренды авто
  createRentalLink(pickupLocation, dropoffLocation, pickupDate, dropoffDate) {
    const baseUrl = 'https://www.rentalcars.com/';
    const params = new URLSearchParams({
      affiliateCode: this.affiliateId,
      pickupLocation,
      dropoffLocation,
      pickupDate,
      dropoffDate,
      currency: 'RUB',
      language: 'ru'
    });

    return `${baseUrl}?${params.toString()}`;
  }
}

// Экспорт всех API классов
module.exports = {
  SkyscannerAPI,
  GooglePlacesAPI,
  WeatherAPI,
  CurrencyAPI,
  BookingAPI,
  ViatorAPI,
  RentalCarsAPI
}; 