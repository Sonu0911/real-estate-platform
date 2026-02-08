# 🏢 Real Estate Platform - Backend API

A comprehensive **Node.js** backend application for a real estate platform that supports **buyers**, **sellers (builders)**, and **admins** with complete property management, appointment scheduling, and admin moderation capabilities.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [System Requirements](#-system-requirements)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [User Roles & Permissions](#-user-roles--permissions)
- [API Endpoints](#-api-endpoints)
- [Database Schema](#-database-schema)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based secure authentication
- Role-based access control (Buyer, Seller, Admin)
- Google OAuth integration (Mocked)
- Password encryption with bcrypt
- Protected routes with middleware

### 👥 User Management
**Buyers:**
- Browse properties without authentication
- Save favorite properties
- Schedule video calls or site visits
- View saved properties and appointments

**Sellers (Builders):**
- Must register and complete payment before listing
- Create, update, and manage property listings
- View buyer inquiries and scheduled appointments
- Access property statistics

**Admins:**
- Manage all users (approve/block sellers)
- Approve or reject property listings
- View platform-wide analytics
- Access comprehensive dashboard

### 🏠 Property Management
- Complete CRUD operations
- Multi-image and video upload support
- Advanced search and filtering:
  - Location (city, locality, state)
  - Configuration (1BHK, 2BHK, 3BHK, etc.)
  - Budget range
  - Property type
  - Furnishing status
- Premium listings with higher visibility
- Admin approval workflow
- Soft delete functionality

### 📅 Appointment System
- Two types: Video Call & Site Visit
- Schedule management
- Status tracking (scheduled, completed, cancelled, rescheduled)
- Buyer and seller notes
- Auto-generated meeting links for video calls
- Reschedule functionality

### ⭐ Favorites
- Add/remove properties to favorites
- User-specific favorites list
- Quick favorite status check

### 🔔 Notifications (Mocked)
- Appointment notifications
- Property approval/rejection alerts
- Payment confirmations
- Email, SMS, and WhatsApp flags
- Notification history for audit

### 💰 Monetization
- Seller registration fee processing (mocked)
- Premium listing support
- Payment verification system

### 📊 Admin Dashboard
- User statistics
- Property analytics
- Appointment metrics
- Recent activity tracking
- Growth metrics
- Configuration and city-wise reports

### 📚 Swagger Documentation
- Complete API documentation
- Interactive testing interface
- Request/response schemas
- Authentication examples
- Error response documentation

---

## 🛠️ Tech Stack

- **Runtime:** Node.js (v14+)
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** Express Validator
- **File Upload:** Multer
- **Documentation:** Swagger (OpenAPI 3.0)
- **Security:** bcryptjs for password hashing
- **Environment:** dotenv

---

## 💻 System Requirements

- **Node.js:** >= 14.x
- **npm:** >= 6.x
- **MongoDB:** >= 4.x
- **OS:** Windows, macOS, or Linux

---

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd real-estate-backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup MongoDB

**Option A: Local MongoDB**
```bash
# For macOS
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# For Ubuntu
sudo apt-get install mongodb
sudo systemctl start mongod

# For Windows
# Download and install from https://www.mongodb.com/try/download/community
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Update `MONGO_URI` in `.env`

### 4. Create Environment File
```bash
cp .env.example .env
# Edit .env with your values
```

### 5. Create Uploads Directory
```bash
mkdir uploads
```

### 6. Run the Application

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

---

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/real-estate

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Optional: Cloudinary (for image hosting)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port number | `5000` |
| `NODE_ENV` | Environment mode | `development` or `production` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/real-estate` |
| `JWT_SECRET` | Secret key for JWT signing | `your_secret_key` |
| `JWT_EXPIRE` | JWT token expiration time | `7d` |

---

## 📁 Project Structure

```
real-estate-backend/
├── src/
│   ├── config/
│   │   ├── database.js           # MongoDB connection
│   │   └── swagger.js             # Swagger configuration
│   ├── controllers/
│   │   ├── auth.controller.js     # Authentication logic
│   │   ├── user.controller.js     # User operations
│   │   ├── property.controller.js # Property CRUD
│   │   ├── appointment.controller.js
│   │   ├── favorite.controller.js
│   │   └── admin.controller.js    # Admin operations
│   ├── middlewares/
│   │   ├── auth.middleware.js     # JWT verification
│   │   ├── roleCheck.middleware.js # Role-based access
│   │   ├── upload.middleware.js   # File upload handling
│   │   └── errorHandler.middleware.js
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Property.model.js
│   │   ├── Appointment.model.js
│   │   ├── Favorite.model.js
│   │   └── Notification.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── property.routes.js
│   │   ├── appointment.routes.js
│   │   ├── favorite.routes.js
│   │   └── admin.routes.js
│   ├── services/
│   │   ├── notification.service.js # Notification logic
│   │   └── payment.service.js      # Payment processing
│   ├── utils/
│   │   ├── constants.js            # App constants
│   │   └── responseHandler.js      # Response formatting
│   └── app.js                      # Express app setup
├── uploads/                        # File uploads directory
├── .env                           # Environment variables
├── .gitignore
├── package.json
├── server.js                      # Entry point
└── README.md
```

---

## 📚 API Documentation

### Access Swagger UI
Once the server is running, access the interactive API documentation:

```
http://localhost:5000/api-docs
```

### Health Check
```
GET http://localhost:5000/health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-02-06T10:30:00.000Z"
}
```

---

## 👤 User Roles & Permissions

### 🛒 Buyer
- ✅ Browse properties (no auth required)
- ✅ Register/Login
- ✅ Save favorite properties (auth required)
- ✅ Schedule appointments (auth required)
- ✅ View own favorites and appointments
- ❌ Cannot create properties
- ❌ Cannot access admin panel

### 🏗️ Seller (Builder)
- ✅ Register/Login
- ✅ **Must pay registration fee** before listing
- ✅ **Must get admin approval** before listing
- ✅ Create and manage own properties
- ✅ View buyer appointments
- ✅ Mark properties as premium
- ❌ Cannot approve own properties
- ❌ Cannot access admin panel

### 👨‍💼 Admin
- ✅ Full access to all features
- ✅ Approve/reject property listings
- ✅ Approve/block seller accounts
- ✅ View all users, properties, appointments
- ✅ Access analytics and dashboard
- ✅ Toggle user active status
- ✅ View platform-wide statistics

---

## 🔌 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | ❌ |
| POST | `/login` | User login | ❌ |
| POST | `/google` | Google OAuth (mocked) | ❌ |
| GET | `/me` | Get current user | ✅ |
| PUT | `/profile` | Update profile | ✅ |
| PUT | `/change-password` | Change password | ✅ |

### Property Routes (`/api/properties`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/` | Create property | ✅ | Seller |
| GET | `/` | Get all properties (with filters) | ❌ | Public |
| GET | `/:id` | Get single property | ❌ | Public |
| GET | `/my-properties` | Get seller's properties | ✅ | Seller |
| GET | `/stats` | Get property statistics | ✅ | Seller |
| PUT | `/:id` | Update property | ✅ | Seller/Admin |
| DELETE | `/:id` | Delete property | ✅ | Seller/Admin |

### Appointment Routes (`/api/appointments`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/` | Create appointment | ✅ | Buyer |
| GET | `/` | Get appointments | ✅ | Buyer/Seller |
| GET | `/:id` | Get single appointment | ✅ | Buyer/Seller |
| GET | `/stats` | Get appointment stats | ✅ | Buyer/Seller |
| PUT | `/:id/status` | Update appointment status | ✅ | Buyer/Seller |
| PUT | `/:id/reschedule` | Reschedule appointment | ✅ | Buyer/Seller |

### Favorite Routes (`/api/favorites`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/` | Get all favorites | ✅ | Buyer |
| POST | `/:propertyId` | Add to favorites | ✅ | Buyer |
| DELETE | `/:propertyId` | Remove from favorites | ✅ | Buyer |
| GET | `/check/:propertyId` | Check if favorited | ✅ | Buyer |

### Admin Routes (`/api/admin`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/dashboard` | Get dashboard stats | ✅ | Admin |
| GET | `/analytics` | Get platform analytics | ✅ | Admin |
| GET | `/users` | Get all users | ✅ | Admin |
| GET | `/users/:id` | Get user by ID | ✅ | Admin |
| PUT | `/users/:id/status` | Toggle user status | ✅ | Admin |
| PUT | `/sellers/:id/approval` | Approve/block seller | ✅ | Admin |
| GET | `/properties` | Get all properties | ✅ | Admin |
| PUT | `/properties/:id/approval` | Approve/reject property | ✅ | Admin |
| GET | `/appointments` | Get all appointments | ✅ | Admin |

### User Routes (`/api/users`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/seller-payment` | Process seller payment | ✅ | Seller |
| GET | `/notifications` | Get notifications | ✅ | All |
| GET | `/notifications/unread-count` | Get unread count | ✅ | All |
| PUT | `/notifications/:id/read` | Mark as read | ✅ | All |

---

## 🗃️ Database Schema

### Collections

#### 1. Users
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: String (buyer/seller/admin),
  isPaid: Boolean,
  paymentDate: Date,
  paymentAmount: Number,
  companyName: String,
  isApproved: String (pending/approved/blocked),
  googleId: String,
  avatar: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. Properties
```javascript
{
  seller: ObjectId (ref: User),
  title: String,
  description: String,
  price: Number,
  configuration: String,
  location: {
    city: String,
    locality: String,
    state: String,
    address: String,
    latitude: Number,
    longitude: Number
  },
  budgetRange: { min: Number, max: Number },
  possessionDate: Date,
  amenities: [String],
  media: {
    sampleFlatVideo: String,
    buildingVideo: String,
    localityVideo: String,
    images: [String]
  },
  isPremium: Boolean,
  status: String (pending/approved/rejected),
  rejectionReason: String,
  area: { value: Number, unit: String },
  propertyType: String,
  furnishingStatus: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

#### 3. Appointments
```javascript
{
  buyer: ObjectId (ref: User),
  seller: ObjectId (ref: User),
  property: ObjectId (ref: Property),
  type: String (video_call/site_visit),
  scheduledDate: Date,
  scheduledTime: String,
  status: String (scheduled/completed/cancelled/rescheduled),
  buyerNotes: String,
  sellerNotes: String,
  meetingLink: String,
  address: String,
  cancelledBy: ObjectId (ref: User),
  cancellationReason: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### 4. Favorites
```javascript
{
  buyer: ObjectId (ref: User),
  property: ObjectId (ref: Property),
  createdAt: Date,
  updatedAt: Date
}
```

#### 5. Notifications
```javascript
{
  user: ObjectId (ref: User),
  type: String,
  title: String,
  message: String,
  relatedEntity: {
    entityType: String,
    entityId: ObjectId
  },
  deliveryMethod: {
    email: Boolean,
    sms: Boolean,
    whatsapp: Boolean
  },
  isRead: Boolean,
  isSent: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes

**User Model:**
- `email` (unique)
- `role + isApproved`

**Property Model:**
- `location.city + location.locality`
- `configuration`
- `price`
- `possessionDate`
- `status + isPremium + createdAt`

**Appointment Model:**
- `buyer + scheduledDate`
- `seller + status`
- `property`

**Favorite Model:**
- `buyer + property` (unique compound index)

**Notification Model:**
- `user + isRead + createdAt`

---

## 🧪 Testing

### Using Postman

1. **Import Collection:** Import the Postman collection (if provided)
2. **Set Environment Variables:**
   - `base_url`: `http://localhost:5000`
   - `token`: JWT token from login

### Manual Testing Flow

#### Step 1: Register Admin
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@test.com",
  "password": "admin123",
  "phone": "9876543210",
  "role": "admin"
}
```

#### Step 2: Register Seller
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Builder ABC",
  "email": "seller@test.com",
  "password": "seller123",
  "phone": "9876543211",
  "role": "seller",
  "companyName": "ABC Constructions"
}
```

#### Step 3: Login as Seller
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "seller@test.com",
  "password": "seller123"
}

# Copy the token from response
```

#### Step 4: Process Seller Payment
```bash
POST http://localhost:5000/api/users/seller-payment
Authorization: Bearer <seller-token>
Content-Type: application/json

{
  "amount": 5000
}
```

#### Step 5: Login as Admin & Approve Seller
```bash
# First login as admin to get admin token
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@test.com",
  "password": "admin123"
}

# Then approve seller
PUT http://localhost:5000/api/admin/sellers/<seller-id>/approval
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "approved"
}
```

#### Step 6: Create Property (as Seller)
```bash
POST http://localhost:5000/api/properties
Authorization: Bearer <seller-token>
Content-Type: multipart/form-data

# Form data:
title: Luxury 3BHK Apartment
description: Beautiful apartment with modern amenities
price: 5000000
configuration: 3BHK
propertyType: apartment
possessionDate: 2025-12-31
location: {"city":"Mumbai","locality":"Andheri","state":"Maharashtra"}
amenities: ["Swimming Pool","Gym","Parking"]
furnishingStatus: furnished
images: [file1.jpg, file2.jpg]
```

#### Step 7: Admin Approve Property
```bash
PUT http://localhost:5000/api/admin/properties/<property-id>/approval
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "approved"
}
```

#### Step 8: Register & Login as Buyer
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Buyer",
  "email": "buyer@test.com",
  "password": "buyer123",
  "phone": "9876543212",
  "role": "buyer"
}

# Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "buyer@test.com",
  "password": "buyer123"
}
```

#### Step 9: Browse Properties
```bash
GET http://localhost:5000/api/properties?city=Mumbai&minPrice=1000000&maxPrice=10000000
```

#### Step 10: Add to Favorites
```bash
POST http://localhost:5000/api/favorites/<property-id>
Authorization: Bearer <buyer-token>
```

#### Step 11: Schedule Appointment
```bash
POST http://localhost:5000/api/appointments
Authorization: Bearer <buyer-token>
Content-Type: application/json

{
  "propertyId": "<property-id>",
  "type": "video_call",
  "scheduledDate": "2025-02-15",
  "scheduledTime": "10:00 AM",
  "buyerNotes": "Interested in this property"
}
```

### Search & Filter Examples

```bash
# Filter by city
GET /api/properties?city=Mumbai

# Filter by price range
GET /api/properties?minPrice=1000000&maxPrice=5000000

# Filter by configuration
GET /api/properties?configuration=3BHK

# Filter by property type
GET /api/properties?propertyType=apartment

# Filter by furnishing
GET /api/properties?furnishingStatus=furnished

# Search
GET /api/properties?search=luxury

# Combine filters
GET /api/properties?city=Mumbai&configuration=3BHK&minPrice=2000000&maxPrice=8000000

# Pagination
GET /api/properties?page=1&limit=10

# Sort
GET /api/properties?sortBy=price&sortOrder=asc
```

---

## 🚢 Deployment

### Deploy to Heroku

1. **Install Heroku CLI**
```bash
npm install -g heroku
```

2. **Login to Heroku**
```bash
heroku login
```

3. **Create Heroku App**
```bash
heroku create your-app-name
```

4. **Set Environment Variables**
```bash
heroku config:set MONGO_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set NODE_ENV=production
```

5. **Deploy**
```bash
git push heroku main
```

### Deploy to Railway

1. Create account on [Railway](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Select repository
4. Add environment variables
5. Deploy

### Deploy to Render

1. Create account on [Render](https://render.com)
2. Click "New +" → "Web Service"
3. Connect GitHub repository
4. Configure:
   - Build Command: `npm install`
   - Start Command: `npm start`
5. Add environment variables
6. Deploy

---

## 📝 Additional Notes

### File Upload
- Files are stored in `/uploads` directory
- Maximum file size: 50MB
- Supported formats:
  - Images: jpg, jpeg, png, gif, webp
  - Videos: mp4, avi, mov, wmv

### Payment Processing
- Currently mocked
- Ready for integration with:
  - Razorpay
  - Stripe
  - PayPal

### Notifications
- Currently logged to console
- Ready for integration with:
  - SendGrid (Email)
  - Twilio (SMS)
  - WhatsApp Business API

### Google Login
- Currently mocked
- Ready for Google OAuth 2.0 integration

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Style
- Use ESLint for code linting
- Follow Airbnb JavaScript Style Guide
- Write meaningful commit messages
- Add comments for complex logic

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- Express.js documentation
- MongoDB documentation
- Swagger/OpenAPI specification
- All contributors and testers

---


---

## 🔮 Future Enhancements

- [ ] Real-time chat between buyer and seller
- [ ] Email notifications with templates
- [ ] SMS notifications via Twilio
- [ ] WhatsApp notifications
- [ ] Payment gateway integration (Razorpay/Stripe)
- [ ] Google Maps integration for property location
- [ ] Property comparison feature
- [ ] Reviews and ratings
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] AI-powered property recommendations
- [ ] Virtual property tours
- [ ] Document verification
- [ ] EMI calculator
- [ ] Property valuation tool

---

**Made with ❤️ for Real Estate Platform**