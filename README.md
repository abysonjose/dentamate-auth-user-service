# 🔐 DentaMate Auth & User Service

> **Phase 1 - Service 2** - Authentication, authorization, and user management for DentaMate

---

## 🎯 Overview

The Auth & User Service is the identity backbone of the DentaMate ecosystem. It handles:

- ✅ **User Registration** - Secure account creation with password hashing
- ✅ **Authentication** - JWT-based login system
- ✅ **Authorization** - Role-based access control (RBAC)
- ✅ **Token Management** - Access & refresh token generation/verification
- ✅ **Session Management** - Track user sessions across devices
- ✅ **Multi-Tenancy** - Clinic-based tenant isolation
- ✅ **Password Security** - Bcrypt hashing, strength validation, reset flows
- ✅ **Account Security** - Login attempt tracking, account locking

---

## 📋 Features

### Authentication
- User registration with email/password
- Secure login with JWT token generation
- Token verification for API Gateway
- Refresh token mechanism for extended sessions
- Logout (single session or all sessions)

### Authorization
- Role-based access control (RBAC)
- Roles: `super_admin`, `admin`, `doctor`, `receptionist`, `patient`
- Permission-based access
- Clinic-based tenant isolation

### User Management
- User profiles with personal information
- Email verification (structure in place)
- Password reset (structure in place)
- Account activation/deactivation
- Login attempt tracking
- Account locking after failed attempts

### Security
- Password hashing with bcrypt (10 rounds)
- Password strength validation
- JWT access tokens (24h expiry)
- JWT refresh tokens (7d expiry)
- Session tracking with device info
- Rate limiting protection

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- MongoDB 7.0+
- npm 10+

### Installation

```bash
# Clone repository
git clone https://github.com/abysonjose/dentamate-auth-user-service.git
cd dentamate-auth-user-service

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env with your configuration
# IMPORTANT: Set MONGODB_URI and JWT_SECRET
```

### Run Locally

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

### Access
- **Auth Service:** http://localhost:3001
- **Health Check:** http://localhost:3001/health
- **API Docs:** See endpoints below

---

## 🗄️ Database Models

### User Model
```javascript
{
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  phone: String,
  role: Enum ['super_admin', 'admin', 'doctor', 'receptionist', 'patient'],
  clinicId: ObjectId (ref: Clinic),
  isActive: Boolean,
  isEmailVerified: Boolean,
  lastLogin: Date,
  loginAttempts: Number,
  lockUntil: Date
}
```

### Clinic Model
```javascript
{
  name: String,
  email: String,
  phone: String,
  address: Object,
  subscriptionPlan: Enum ['free', 'basic', 'professional', 'enterprise'],
  subscriptionStatus: Enum ['active', 'inactive', 'suspended', 'trial'],
  ownerId: ObjectId (ref: User),
  isActive: Boolean
}
```

### Session Model
```javascript
{
  userId: ObjectId (ref: User),
  clinicId: ObjectId (ref: Clinic),
  refreshToken: String (unique),
  accessToken: String,
  ipAddress: String,
  userAgent: String,
  isActive: Boolean,
  expiresAt: Date (TTL index)
}
```

---

## 📡 API Endpoints

### Authentication

#### `POST /auth/register`
Register a new user

**Request:**
```json
{
  "email": "doctor@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "role": "doctor",
  "clinicId": "clinic-id-here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

#### `POST /auth/login`
Login user

**Request:**
```json
{
  "email": "doctor@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

#### `POST /auth/verify`
Verify JWT token (used by API Gateway)

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:**
```json
{
  "success": true,
  "message": "Token is valid",
  "data": {
    "userId": "user-id",
    "email": "doctor@example.com",
    "role": "doctor",
    "clinicId": "clinic-id"
  }
}
```

#### `POST /auth/refresh`
Refresh access token

**Request:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGc..."
  }
}
```

#### `POST /auth/logout`
Logout user

**Request:**
```json
{
  "refreshToken": "eyJhbGc..." // Optional: logout specific session
}
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

#### `GET /auth/me`
Get current user profile

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user-id",
      "email": "doctor@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "doctor",
      "clinicId": { ... }
    }
  }
}
```

### Health Checks

#### `GET /health`
Basic health check

#### `GET /health/detailed`
Detailed health with database status

#### `GET /health/ready`
Readiness probe

#### `GET /health/live`
Liveness probe

---

## 🔐 Security Features

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- Special characters (optional, configurable)

### Account Protection
- **Login Attempts:** Max 5 failed attempts
- **Account Lock:** 2 hours after max attempts
- **Auto-unlock:** After lock period expires
- **Session Tracking:** IP, user agent, device info

### JWT Tokens
- **Access Token:** 24 hours expiry
- **Refresh Token:** 7 days expiry
- **Secure Storage:** Refresh tokens stored in database
- **Revocation:** Logout invalidates tokens

---

## 🔧 Configuration

### Environment Variables

See `env.example` for all available options.

**Critical Variables:**
```bash
# Application
NODE_ENV=production
PORT=3001

# MongoDB (REQUIRED)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dentamate_auth_db

# JWT (REQUIRED)
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
JWT_REFRESH_SECRET=your-refresh-token-secret-minimum-32-characters

# Password Policy
BCRYPT_ROUNDS=10
PASSWORD_MIN_LENGTH=8
```

---

## 🐳 Docker

### Build Image
```bash
docker build -t dentamate-auth-service .
```

### Run Container
```bash
docker run -p 3001:3001 \
  -e MONGODB_URI=mongodb://... \
  -e JWT_SECRET=your-secret \
  dentamate-auth-service
```

---

## 🧪 Testing

```bash
# Run tests
npm test

# With coverage
npm test -- --coverage
```

### Manual Testing with cURL

**Register:**
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234",
    "firstName": "Test",
    "lastName": "User",
    "role": "patient"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234"
  }'
```

**Verify Token:**
```bash
curl -X POST http://localhost:3001/auth/verify \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

## 🚀 Deployment

### Render Deployment

1. **Create Web Service** in Render
2. **Runtime:** Docker
3. **Image URL:** `ghcr.io/abysonjose/dentamate-auth-user-service:latest`
4. **Set Environment Variables:**
   ```bash
   NODE_ENV=production
   PORT=3001
   MONGODB_URI=mongodb+srv://...
   JWT_SECRET=...
   JWT_REFRESH_SECRET=...
   ```
5. **Get Deploy Hook** from Settings
6. **Add to GitHub Secrets** as `RENDER_DEPLOY_HOOK`

### GitHub Actions

Push to `main` branch triggers automatic deployment:
```bash
git add .
git commit -m "Update Auth Service"
git push origin main
```

---

## 📊 Logging

### Log Levels
- `error` - Errors and exceptions
- `warn` - Warnings (failed logins, etc.)
- `info` - General information
- `debug` - Detailed debugging

### Log Format
```json
{
  "timestamp": "2026-01-11 18:00:00",
  "level": "info",
  "message": "User logged in successfully",
  "service": "dentamate-auth-user-service",
  "userId": "user-123",
  "email": "doctor@example.com"
}
```

---

## 🔗 Integration with API Gateway

The Auth Service integrates with the API Gateway for authentication:

1. **User logs in** → Auth Service issues JWT
2. **User makes request** → API Gateway
3. **Gateway verifies token** → Calls `/auth/verify`
4. **Gateway forwards request** → Downstream service with user context

**Headers forwarded by Gateway:**
```
X-User-Id: user-id
X-Clinic-Id: clinic-id
X-User-Role: doctor
```

---

## 🛠️ Development

### Project Structure
```
src/
├── config/
│   └── config.js              # Configuration management
├── controllers/
│   └── auth.controller.js     # Authentication logic
├── database/
│   └── mongodb.js             # MongoDB connection
├── middleware/
│   ├── auth.middleware.js     # JWT verification
│   └── validation.middleware.js # Input validation
├── models/
│   ├── User.model.js          # User schema
│   ├── Clinic.model.js        # Clinic schema
│   └── Session.model.js       # Session schema
├── routes/
│   ├── auth.routes.js         # Auth endpoints
│   └── health.routes.js       # Health endpoints
├── utils/
│   ├── jwt.util.js            # JWT utilities
│   ├── password.util.js       # Password utilities
│   └── logger.js              # Winston logger
├── app.js                     # Express app setup
└── index.js                   # Entry point
```

---

## 🔍 Troubleshooting

### MongoDB Connection Failed
- Check `MONGODB_URI` is correct
- Ensure MongoDB is running
- Verify network connectivity
- Check firewall rules

### JWT Verification Failed
- Ensure `JWT_SECRET` matches between services
- Check token expiration
- Verify Authorization header format

### Account Locked
- Wait 2 hours for auto-unlock
- Or manually update `lockUntil` in database

---

## 📝 Scripts

```bash
npm start       # Start production server
npm run dev     # Start development server with nodemon
npm test        # Run tests
npm run lint    # Run ESLint
```

---

## 🔗 Related Services

- [API Gateway](https://github.com/abysonjose/dentamate-api-gateway)
- [Clinic Core Service](https://github.com/abysonjose/dentamate-clinic-core-service)
- [Infrastructure Templates](https://github.com/abysonjose/dentamate-infra-devops)

---

## 📄 License

MIT

---

**Built with ❤️ for DentaMate**
