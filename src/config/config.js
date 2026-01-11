// ============================================
// Configuration Management
// ============================================

require('dotenv').config();

const config = {
  // Application
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3001,
  serviceName: process.env.SERVICE_NAME || 'dentamate-auth-user-service',
  logLevel: process.env.LOG_LEVEL || 'info',

  // MongoDB
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/dentamate_auth_db',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    expiry: process.env.JWT_EXPIRY || '24h',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-in-production',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
  },

  // Bcrypt
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 10,
  },

  // Password Policy
  password: {
    minLength: parseInt(process.env.PASSWORD_MIN_LENGTH, 10) || 8,
    requireUppercase: process.env.PASSWORD_REQUIRE_UPPERCASE !== 'false',
    requireLowercase: process.env.PASSWORD_REQUIRE_LOWERCASE !== 'false',
    requireNumber: process.env.PASSWORD_REQUIRE_NUMBER !== 'false',
    requireSpecial: process.env.PASSWORD_REQUIRE_SPECIAL === 'true',
  },

  // Session
  session: {
    secret: process.env.SESSION_SECRET || 'dev-session-secret',
    expiry: parseInt(process.env.SESSION_EXPIRY, 10) || 86400000, // 24 hours
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
    credentials: process.env.CORS_CREDENTIALS === 'true',
  },

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },

  // API Gateway
  apiGateway: {
    url: process.env.API_GATEWAY_URL || 'http://localhost:3000',
  },

  // Health Check
  healthCheckEnabled: process.env.HEALTH_CHECK_ENABLED !== 'false',
};

// Validate critical configuration
if (config.env === 'production') {
  if (config.jwt.secret === 'dev-secret-change-in-production') {
    console.error('❌ FATAL: JWT_SECRET must be set in production!');
    process.exit(1);
  }
  if (config.jwt.refreshSecret === 'dev-refresh-secret-change-in-production') {
    console.error('❌ FATAL: JWT_REFRESH_SECRET must be set in production!');
    process.exit(1);
  }
  if (!config.mongodb.uri || config.mongodb.uri.includes('localhost')) {
    console.error('❌ FATAL: MONGODB_URI must be set to production database!');
    process.exit(1);
  }
}

module.exports = config;
