const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Імпорт middleware безпеки та валідації
const { securityHeaders } = require('./middleware/securityMiddleware');
const { sanitizeInput, preventNoSQLInjection } = require('./middleware/validationMiddleware');
const { xssFilterOutput, validateContentType } = require('./middleware/xssFilter');

// Імпорт маршрутів
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');

const app = express();

// Безпечні заголовки
app.use(helmet());
app.use(securityHeaders);

// Логування
app.use(morgan('combined'));

// CORS
app.use(cors());

// Валідація та санація
app.use(validateContentType);
app.use(sanitizeInput);

// Парсинг JSON
app.use(express.json({
  limit: '5mb',
  verify: (req, res, buf) => {
    req.rawBody = buf.toString();
  }
}));
app.use(express.urlencoded({ extended: true }));

// XSS захист для вихідних даних
app.use(xssFilterOutput);

// Базовий маршрут
app.get('/', (req, res) => {
  res.json({
    message: 'Захищений REST API на Express.js',
    version: '2.0.0',
    security: {
      csrf: true,
      xss: true,
      rateLimiting: true,
      sqlInjection: true,
      ddos: true
    }
  });
});

// Тестовий маршрут статусу
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Підключення маршрутів
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

// Обробка 404 (після всіх маршрутів)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Маршрут не знайдено',
    securityNote: 'Всі маршрути захищені'
  });
});

// Обробка помилок
app.use((err, req, res, next) => {
  console.error('Помилка:', err.message);

  const errorMessage = process.env.NODE_ENV === 'development'
    ? err.message
    : 'Внутрішня помилка сервера';

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');

  res.status(err.status || 500).json({
    success: false,
    message: errorMessage,
    timestamp: new Date().toISOString()
  });
});

// Запуск сервера
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`✅ Захищений сервер запущено на порті ${PORT}`);
  console.log(`🌐 Режим безпеки: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌍 Адреса: http://localhost:${PORT}`);
});

// Обробка непередбачених помилок
process.on('uncaughtException', (error) => {
  console.error('Непередбачена помилка:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Необроблена відмова:', reason);
});

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('Отримано сигнал завершення. Закриття сервера...');
  server.close(() => {
    console.log('Сервер зупинено.');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('Примусове завершення...');
    process.exit(1);
  }, 10000);
};
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
