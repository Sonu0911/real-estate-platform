# Real Estate Platform Backend API

Complete Node.js backend for a real estate platform with Buyers, Sellers & Admin roles.

## Features
- ✅ JWT Authentication with role-based access
- ✅ Property listings with admin approval
- ✅ Search & filtering
- ✅ Appointments (Video call & Site visit)
- ✅ Favorites system
- ✅ File uploads for property images
- ✅ Rate limiting & security
- ✅ Swagger API documentation

## Installation
```bash
npm install
```

## Environment Setup
Create `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/real-estate
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
FRONTEND_URL=http://localhost:3000
```

## Run
```bash
# Development
npm run dev

# Production
npm start
```

## API Documentation
```
http://localhost:5000/api-docs
```

## Test Flow

### 1. Create Admin
POST `/api/auth/register`
```json
{
  "name": "Admin",
  "email": "admin@test.com",
  "password": "Admin@123",
  "phone": "9999999999",
  "role": "admin"
}
```

### 2. Create Seller
POST `/api/auth/register`
```json
{
  "name": "Builder ABC",
  "email": "seller@test.com",
  "password": "Seller@123",
  "phone": "8888888888",
  "role": "seller"
}
```

### 3. Admin approves & marks seller as paid
PUT `/api/users/{sellerId}/approve`
PUT `/api/users/{sellerId}/payment`

### 4. Seller creates property
POST `/api/properties`
(With Bearer token in header)

### 5. Admin approves property
PUT `/api/properties/admin/approve/{propertyId}`

### 6. Public can search
GET `/api/properties?city=Mumbai&minPrice=4000000`

## Security Features
- Helmet for security headers
- Rate limiting on auth routes
- Input validation with Joi
- XSS & NoSQL injection prevention
- File upload restrictions