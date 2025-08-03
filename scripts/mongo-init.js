// Инициализация баз данных для UltiBooking Platform

// Создаем базы данных для каждого микросервиса
const databases = [
  'ultibooking-auth',
  'ultibooking-bookings', 
  'ultibooking-payments',
  'ultibooking-recommendations',
  'ultibooking-reviews'
];

// Создаем пользователей для каждой базы данных
databases.forEach(dbName => {
  db = db.getSiblingDB(dbName);
  
  // Создаем пользователя для базы данных
  db.createUser({
    user: `ultibooking_${dbName.split('-')[1]}`,
    pwd: 'ultibooking2025',
    roles: [
      {
        role: 'readWrite',
        db: dbName
      }
    ]
  });
  
  print(`Created user for database: ${dbName}`);
});

// Создаем индексы для оптимизации
print('Creating indexes...');

// Auth Service indexes
db = db.getSiblingDB('ultibooking-auth');
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
db.sessions.createIndex({ "userId": 1 });
db.sessions.createIndex({ "expiresAt": 1 }, { expireAfterSeconds: 0 });

// Booking Service indexes
db = db.getSiblingDB('ultibooking-bookings');
db.bookings.createIndex({ "userId": 1 });
db.bookings.createIndex({ "propertyId": 1 });
db.bookings.createIndex({ "checkIn": 1, "checkOut": 1 });
db.bookings.createIndex({ "status": 1 });
db.bookings.createIndex({ "createdAt": 1 });

// Payment Service indexes
db = db.getSiblingDB('ultibooking-payments');
db.payments.createIndex({ "userId": 1 });
db.payments.createIndex({ "bookingId": 1 });
db.payments.createIndex({ "status": 1 });
db.payments.createIndex({ "createdAt": 1 });
db.transactions.createIndex({ "paymentId": 1 });

// Recommendation Service indexes
db = db.getSiblingDB('ultibooking-recommendations');
db.recommendations.createIndex({ "userId": 1 });
db.recommendations.createIndex({ "propertyId": 1 });
db.recommendations.createIndex({ "score": -1 });
db.userPreferences.createIndex({ "userId": 1 }, { unique: true });

// Review Service indexes
db = db.getSiblingDB('ultibooking-reviews');
db.reviews.createIndex({ "propertyId": 1 });
db.reviews.createIndex({ "userId": 1 });
db.reviews.createIndex({ "rating": 1 });
db.reviews.createIndex({ "createdAt": 1 });
db.reviews.createIndex({ "status": 1 });

print('Database initialization completed successfully!'); 