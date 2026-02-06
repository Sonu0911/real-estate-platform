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
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            role: { type: 'string', enum: ['buyer', 'seller', 'admin'] },
            isPaid: { type: 'boolean' },
            isApproved: { type: 'string', enum: ['pending', 'approved', 'blocked'] },
            companyName: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Property: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            seller: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            configuration: { type: 'string', enum: ['1BHK', '2BHK', '3BHK', '4BHK', '5BHK', 'Villa', 'Plot'] },
            location: {
              type: 'object',
              properties: {
                city: { type: 'string' },
                locality: { type: 'string' },
                state: { type: 'string' }
              }
            },
            possessionDate: { type: 'string', format: 'date' },
            amenities: { type: 'array', items: { type: 'string' } },
            isPremium: { type: 'boolean' },
            status: { type: 'string', enum: ['pending', 'approved', 'rejected'] },
            propertyType: { type: 'string', enum: ['apartment', 'villa', 'plot', 'penthouse', 'studio'] },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Appointment: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            buyer: { type: 'string' },
            seller: { type: 'string' },
            property: { type: 'string' },
            type: { type: 'string', enum: ['video_call', 'site_visit'] },
            scheduledDate: { type: 'string', format: 'date' },
            scheduledTime: { type: 'string' },
            status: { type: 'string', enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'] },
            meetingLink: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: { type: 'array', items: { type: 'string' } }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: { type: 'object' }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Access token is missing or invalid',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        ValidationError: {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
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