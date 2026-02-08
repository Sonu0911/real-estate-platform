const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Real Estate Platform API',
      version: '1.0.0',
      description: 'A comprehensive real estate platform API with buyer, seller, and admin roles',
      contact: {
        name: 'API Support',
        email: 'support@realestate.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: Bearer <token>'
        }
      }
    },
    tags: [
      { name: 'Authentication', description: 'User authentication and authorization' },
      { name: 'Properties', description: 'Property management' },
      { name: 'Appointments', description: 'Appointment scheduling and management' },
      { name: 'Favorites', description: 'Favorite properties management' },
      { name: 'Admin', description: 'Admin operations' },
      { name: 'Users', description: 'User operations' }
    ]
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;