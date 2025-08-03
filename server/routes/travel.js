const express = require('express');
const router = express.Router();
const {
  SkyscannerAPI,
  GooglePlacesAPI,
  WeatherAPI,
  CurrencyAPI,
  BookingAPI,
  ViatorAPI,
  RentalCarsAPI
} = require('../services/travelAPIs');

// Инициализация API классов
const skyscannerAPI = new SkyscannerAPI();
const googlePlacesAPI = new GooglePlacesAPI();
const weatherAPI = new WeatherAPI();
const currencyAPI = new CurrencyAPI();
const bookingAPI = new BookingAPI();
const viatorAPI = new ViatorAPI();
const rentalCarsAPI = new RentalCarsAPI();

// ===== АВИАБИЛЕТЫ =====

// Поиск авиабилетов
router.get('/flights/search', async (req, res) => {
  try {
    const { origin, destination, date, returnDate } = req.query;

    if (!origin || !destination || !date) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать origin, destination и date'
      });
    }

    const result = await skyscannerAPI.searchFlights(origin, destination, date, returnDate);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Поиск авиабилетов выполнен успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка поиска авиабилетов',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Flight search error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// Поиск мест для авиабилетов
router.get('/flights/places', async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать query'
      });
    }

    const result = await skyscannerAPI.getPlaces(query);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Поиск мест выполнен успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка поиска мест',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Places search error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// ===== ОТЕЛИ =====

// Поиск отелей через Google Places
router.get('/hotels/search', async (req, res) => {
  try {
    const { location, radius = 5000 } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать location'
      });
    }

    const result = await googlePlacesAPI.searchNearbyHotels(location, radius);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Поиск отелей выполнен успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка поиска отелей',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Hotels search error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// Создание ссылки на Booking.com
router.post('/hotels/booking-link', (req, res) => {
  try {
    const { hotelId, checkIn, checkOut, guests = 1 } = req.body;

    if (!hotelId || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать hotelId, checkIn и checkOut'
      });
    }

    const bookingLink = bookingAPI.createHotelLink(hotelId, checkIn, checkOut, guests);

    res.json({
      success: true,
      data: {
        link: bookingLink,
        hotelId,
        checkIn,
        checkOut,
        guests
      },
      message: 'Ссылка на Booking.com создана успешно'
    });
  } catch (error) {
    console.error('Booking link error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// ===== МЕСТА И ДОСТОПРИМЕЧАТЕЛЬНОСТИ =====

// Поиск мест
router.get('/places/search', async (req, res) => {
  try {
    const { query, location } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать query'
      });
    }

    const result = await googlePlacesAPI.searchPlaces(query, location);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Поиск мест выполнен успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка поиска мест',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Places search error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// Детали места
router.get('/places/:placeId', async (req, res) => {
  try {
    const { placeId } = req.params;

    const result = await googlePlacesAPI.getPlaceDetails(placeId);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Детали места получены успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка получения деталей места',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Place details error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// ===== ПОГОДА =====

// Текущая погода
router.get('/weather/current', async (req, res) => {
  try {
    const { city } = req.query;

    if (!city) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать city'
      });
    }

    const result = await weatherAPI.getCurrentWeather(city);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Данные о погоде получены успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка получения данных о погоде',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Weather error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// Прогноз погоды
router.get('/weather/forecast', async (req, res) => {
  try {
    const { city, days = 5 } = req.query;

    if (!city) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать city'
      });
    }

    const result = await weatherAPI.getWeatherForecast(city, days);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Прогноз погоды получен успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка получения прогноза погоды',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Weather forecast error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// ===== ВАЛЮТЫ =====

// Курсы валют
router.get('/currency/rates', async (req, res) => {
  try {
    const { base = 'RUB' } = req.query;

    const result = await currencyAPI.getExchangeRates(base);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Курсы валют получены успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка получения курсов валют',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Currency rates error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// Конвертация валют
router.post('/currency/convert', async (req, res) => {
  try {
    const { from, to, amount } = req.body;

    if (!from || !to || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать from, to и amount'
      });
    }

    const result = await currencyAPI.convertCurrency(from, to, amount);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Конвертация валют выполнена успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка конвертации валют',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Currency convert error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// ===== ТУРЫ И ЭКСКУРСИИ =====

// Поиск туров
router.get('/tours/search', async (req, res) => {
  try {
    const { destination, startDate, endDate } = req.query;

    if (!destination || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать destination, startDate и endDate'
      });
    }

    const result = await viatorAPI.searchTours(destination, startDate, endDate);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Поиск туров выполнен успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка поиска туров',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Tours search error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// Детали тура
router.get('/tours/:tourId', async (req, res) => {
  try {
    const { tourId } = req.params;

    const result = await viatorAPI.getTourDetails(tourId);

    if (result.success) {
      res.json({
        success: true,
        data: result.data,
        message: 'Детали тура получены успешно'
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Ошибка получения деталей тура',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Tour details error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// ===== АРЕНДА АВТО =====

// Создание ссылки на аренду авто
router.post('/cars/rental-link', (req, res) => {
  try {
    const { pickupLocation, dropoffLocation, pickupDate, dropoffDate } = req.body;

    if (!pickupLocation || !dropoffLocation || !pickupDate || !dropoffDate) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать pickupLocation, dropoffLocation, pickupDate и dropoffDate'
      });
    }

    const rentalLink = rentalCarsAPI.createRentalLink(
      pickupLocation,
      dropoffLocation,
      pickupDate,
      dropoffDate
    );

    res.json({
      success: true,
      data: {
        link: rentalLink,
        pickupLocation,
        dropoffLocation,
        pickupDate,
        dropoffDate
      },
      message: 'Ссылка на аренду авто создана успешно'
    });
  } catch (error) {
    console.error('Rental link error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

// ===== КОМПЛЕКСНЫЙ ПОИСК =====

// Комплексный поиск путешествия
router.post('/travel/search', async (req, res) => {
  try {
    const { 
      origin, 
      destination, 
      departureDate, 
      returnDate, 
      guests = 1,
      includeHotels = true,
      includeTours = true,
      includeCars = true
    } = req.body;

    if (!origin || !destination || !departureDate) {
      return res.status(400).json({
        success: false,
        message: 'Необходимо указать origin, destination и departureDate'
      });
    }

    const results = {};

    // Поиск авиабилетов
    const flightsResult = await skyscannerAPI.searchFlights(origin, destination, departureDate, returnDate);
    results.flights = flightsResult;

    // Поиск отелей
    if (includeHotels) {
      const hotelsResult = await googlePlacesAPI.searchNearbyHotels(destination);
      results.hotels = hotelsResult;
    }

    // Поиск туров
    if (includeTours) {
      const toursResult = await viatorAPI.searchTours(destination, departureDate, returnDate);
      results.tours = toursResult;
    }

    // Погода в пункте назначения
    const weatherResult = await weatherAPI.getCurrentWeather(destination);
    results.weather = weatherResult;

    // Курсы валют
    const currencyResult = await currencyAPI.getExchangeRates('RUB');
    results.currency = currencyResult;

    res.json({
      success: true,
      data: results,
      message: 'Комплексный поиск выполнен успешно'
    });

  } catch (error) {
    console.error('Complex search error:', error);
    res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера',
      error: error.message
    });
  }
});

module.exports = router; 