# 🏠 Real Estate Platform - Backend API

A comprehensive Node.js backend application for a real estate platform supporting buyers, sellers (builders), and admins with complete authentication, property management, and appointment booking features.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints Overview](#api-endpoints-overview)
- [Testing](#testing)
- [Key Features Explained](#key-features-explained)

## ✨ Features

### Authentication & Authorization
- JWT-based secure authentication
- Role-based access control (Buyer, Seller, Admin)
- Mock Google login implementation
- Password encryption using bcrypt

### User Management
- **Buyers**: Browse properties, save favorites, schedule appointments
- **Sellers**: Create and manage property listings (after payment & admin approval)
- **Admins**: Manage users, approve sellers, approve properties

### Property Management
- Complete CRUD operations for properties
- Admin approval workflow
- Premium listing support with priority display
- Advanced search and filtering
- Pagination and sorting

### Appointments
- Video call and site visit booking
- Status tracking (pending, confirmed, completed, cancelled)
- Notification system (mock)

### Additional Features
- Favorites management
- Mock notification service (Email/SMS/WhatsApp)
- Database indexing for optimized search
- Input validation on all endpoints
- Centralized error handling
- Complete Swagger/OpenAPI documentation

## 🛠 Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **Swagger** - API documentation
- **dotenv** - Environment configuration

## 📦 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher) installed
- **MongoDB** installed and running
- **npm** or **yarn** package manager

## 🚀 Installation

### 1. Clone or Download the Project

```bash
# If using Git
git clone <repository-url>
cd real-estate-backend

# OR simply extract the project folder
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start MongoDB

**Option A: Local MongoDB**
```bash
mongod
```

**Option B: Using Docker**
```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory (already provided):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/real-estate
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d
NODE_ENV=development
```

## ▶️ Running the Application

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Documentation

Once the server is running, access the interactive Swagger documentation at:

```
http://localhost:5000/api-docs
```

This provides:
- Complete API reference
- Request/response schemas
- Try-it-out functionality
- Authentication examples

## 📁 Project Structure

```
real-estate-backend/
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   └── swagger.js           # Swagger configuration
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Property.js          # Property schema
│   │   ├── Appointment.js       # Appointment schema
│   │   ├── Favorite.js          # Favorite schema
│   │   └── Notification.js      # Notification schema
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── propertyController.js # Property CRUD
│   │   ├── appointmentController.js # Appointment management
│   │   ├── favoriteController.js # Favorites management
│   │   └── userController.js    # User management (Admin)
│   ├── middlewares/
│   │   ├── auth.js              # JWT authentication
│   │   ├── roleCheck.js         # Role-based access
│   │   └── errorHandler.js      # Centralized error handling
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── propertyRoutes.js    # Property endpoints
│   │   ├── appointmentRoutes.js # Appointment endpoints
│   │   ├── favoriteRoutes.js    # Favorite endpoints
│   │   └── userRoutes.js        # User management endpoints
│   ├── services/
│   │   └── notificationService.js # Notification service
│   ├── validators/
│   │   ├── authValidator.js     # Auth input validation
│   │   ├── propertyValidator.js # Property input validation
│   │   └── appointmentValidator.js # Appointment validation
│   ├── utils/
│   │   └── response.js          # Response helpers
│   └── app.js                   # Express app setup
├── .env                         # Environment variables
├── .gitignore                   # Git ignore file
├── package.json                 # Dependencies
├── README.md                    # This file
└── server.js                    # Entry point
```

## 🗃 Database Schema

### Collections

1. **Users** - Buyers, Sellers, and Admins
2. **Properties** - Property listings
3. **Appointments** - Booking requests
4. **Favorites** - Saved properties
5. **Notifications** - System notifications

### Indexes

Optimized indexes on:
- `location.city`, `location.locality`
- `price`
- `configuration`
- `status`
- User email (unique)

## 🔌 API Endpoints Overview

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `POST /google` - Mock Google login
- `GET /me` - Get current user (Protected)

### Properties (`/api/properties`)
- `GET /` - Get all approved properties (Public)
- `GET /:id` - Get single property
- `POST /` - Create property (Seller, Paid, Approved)
- `PUT /:id` - Update property (Seller, Own)
- `DELETE /:id` - Delete property (Seller, Own)
- `GET /my/properties` - Get seller's properties (Seller)

### Admin Property Management
- `GET /api/properties/admin/all` - Get all properties (Admin)
- `PUT /api/properties/admin/approve/:id` - Approve property (Admin)
- `PUT /api/properties/admin/reject/:id` - Reject property (Admin)

### Appointments (`/api/appointments`)
- `POST /` - Create appointment (Buyer)
- `GET /my` - Get buyer's appointments (Buyer)
- `GET /seller/all` - Get seller's appointments (Seller)
- `PUT /:id/status` - Update appointment status (Seller)
- `PUT /:id/cancel` - Cancel appointment (Buyer)
- `GET /admin/all` - Get all appointments (Admin)

### Favorites (`/api/favorites`)
- `POST /` - Add to favorites (Buyer)
- `GET /` - Get favorites (Buyer)
- `DELETE /:propertyId` - Remove from favorites (Buyer)

### User Management (`/api/users`) - Admin Only
- `GET /` - Get all users
- `PUT /:id/approve` - Approve seller
- `PUT /:id/block` - Block/unblock user
- `PUT /:id/payment` - Mark seller as paid

## 🧪 Testing

### Testing Flow

#### 1. Create Admin Account
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@test.com",
  "password": "admin123",
  "phone": "9999999999",
  "role": "admin"
}
```

#### 2. Create Seller Account
```bash
POST http://localhost:5000/api/auth/register

{
  "name": "Builder ABC",
  "email": "seller@test.com",
  "password": "seller123",
  "phone": "8888888888",
  "role": "seller"
}
```

#### 3. Admin Approves and Marks Seller as Paid
```bash
# Login as admin first and get token
POST http://localhost:5000/api/auth/login

# Then approve seller
PUT http://localhost:5000/api/users/{sellerId}/approve
Authorization: Bearer {adminToken}

# Mark as paid
PUT http://localhost:5000/api/users/{sellerId}/payment
Authorization: Bearer {adminToken}
```

#### 4. Seller Creates Property
```bash
POST http://localhost:5000/api/properties
Authorization: Bearer {sellerToken}

{
  "title": "Luxury 3BHK Apartment",
  "description": "Beautiful apartment with all amenities",
  "price": 5000000,
  "configuration": "3BHK",
  "location": {
    "city": "Mumbai",
    "locality": "Andheri West",
    "state": "Maharashtra",
    "address": "123 Main Road"
  },
  "budgetRange": {
    "min": 4500000,
    "max": 5500000
  },
  "possessionDate": "2026-12-31",
  "amenities": ["Swimming Pool", "Gym", "Parking"]
}
```

#### 5. Admin Approves Property
```bash
PUT http://localhost:5000/api/properties/admin/approve/{propertyId}
Authorization: Bearer {adminToken}
```

#### 6. Buyer Searches Properties
```bash
GET http://localhost:5000/api/properties?city=Mumbai&minPrice=4000000&maxPrice=6000000
# No authentication required
```

#### 7. Buyer Books Appointment
```bash
POST http://localhost:5000/api/appointments
Authorization: Bearer {buyerToken}

{
  "propertyId": "{propertyId}",
  "appointmentType": "video_call",
  "appointmentDate": "2026-02-15T10:00:00Z",
  "message": "Interested in this property"
}
```

## 🔑 Key Features Explained

### Role-Based Access Control

The system implements three distinct user roles:

- **Buyer**: Can browse properties without authentication, but needs to login for favorites and appointments
- **Seller**: Must be paid and admin-approved before creating property listings
- **Admin**: Has full access to manage users, approve sellers, and moderate properties

### Property Approval Workflow

1. Seller creates property → Status: `pending`
2. Admin reviews and approves → Status: `approved`
3. Property becomes visible to public
4. If rejected → Status: `rejected` with admin remarks

### Premium Listings

Sellers can mark properties as premium (`isPremium: true`), which:
- Appear first in search results
- Get higher visibility
- Demonstrate monetization logic

### Search & Filtering

Properties can be filtered by:
- **Location**: City, locality
- **Configuration**: 1BHK, 2BHK, 3BHK, etc.
- **Price Range**: Min and max price
- **Possession Date**: Date range filtering
- **Sorting**: Price, date, premium priority

### Notification System (Mock)

Notifications are generated for:
- Appointment created/confirmed/cancelled
- Property approved/rejected

Delivery methods (mocked): Email, SMS, WhatsApp

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based middleware protection
- Input validation on all endpoints
- MongoDB injection prevention through Mongoose
- CORS enabled for cross-origin requests

## 🐛 Error Handling

Centralized error handling provides consistent error responses:

```json
{
  "success": false,
  "message": "Error description"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

## 📝 Notes

- Google login is mocked for demonstration purposes
- Payment system is mocked (can be integrated with actual payment gateway)
- Notification delivery is mocked (can be integrated with SendGrid, Twilio, etc.)
- File uploads can be implemented using Multer middleware
- Map coordinates (latitude/longitude) are optional fields

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License

## 👨‍💻 Author

Your Name

---

**Happy Coding! 🚀**