const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middlewares/errorHandler');

// ====== YE 5 NAYI LINES ADD KARO ⬇️ ======
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const morgan = require('morgan');
const path = require('path');

const app = express();

// ====== YE SECURITY MIDDLEWARES ADD KARO ⬇️ ======
app.use(helmet()); // Security headers
app.use(mongoSanitize()); // NoSQL injection se bachao
app.use(xss()); // XSS attacks se bachao

// ====== LOGGING ⬇️ ======
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev')); // Request logs
}

// ====== CORS CONFIG (pehle wale ki jagah) ⬇️ ======
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' })); // Body size limit
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ====== STATIC FILES (uploads folder serve karne ke liye) ⬇️ ======
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));


// ========== Swagger Documentation ==========
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ========== Test Route ==========
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: '🏠 Real Estate API is running!',
    docs: 'http://localhost:5000/api-docs'
  });
});

// ========== API Routes ==========
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/properties', require('./routes/propertyRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/favorites', require('./routes/favoriteRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'))

// ========== Error Handler (Last me) ==========
app.use(errorHandler);

module.exports = app;