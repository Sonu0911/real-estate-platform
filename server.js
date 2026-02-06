require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const fs = require('fs');
const path = require('path');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Uploads directory created');
}

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Start server
const server = app.listen(PORT, () => {
  console.log(`

   🏢  Real Estate Platform API                          
                                                        
   🚀  Server running on port ${PORT}                        
   📚  API Documentation: http://localhost:${PORT}/api-docs  
   ✅  Health Check: http://localhost:${PORT}/health         
   🌍  Environment: ${process.env.NODE_ENV || 'development'}                      
                                      
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});