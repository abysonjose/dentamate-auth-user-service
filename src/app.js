// ============================================
// Express Application Setup
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const config = require('./config/config');
const logger = require('./utils/logger');

// Import routes
const authRoutes = require('./routes/auth.routes');
const healthRoutes = require('./routes/health.routes');

// Create Express app
const app = express();

// ==========================================
// Security Middleware
// ==========================================
app.use(helmet());

// ==========================================
// CORS Configuration
// ==========================================
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// ==========================================
// Body Parsing Middleware
// ==========================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==========================================
// Compression
// ==========================================
app.use(compression());

// ==========================================
// Request Logging
// ==========================================
if (config.env === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));
}

// ==========================================
// Request ID & Timestamp
// ==========================================
app.use((req, res, next) => {
  req.id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  req.timestamp = new Date().toISOString();
  res.setHeader('X-Request-Id', req.id);
  next();
});

// ==========================================
// Routes
// ==========================================

// Welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    service: config.serviceName,
    version: '1.0.0',
    message: 'DentaMate Auth & User Service is running',
    timestamp: new Date().toISOString(),
    documentation: '/health/detailed',
  });
});

// Health check routes
app.use('/health', healthRoutes);

// Authentication routes
app.use('/auth', authRoutes);

// ==========================================
// 404 Handler
// ==========================================
app.use((req, res) => {
  logger.warn('Route not found', {
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
  });
});

// ==========================================
// Global Error Handler
// ==========================================
app.use((err, req, res, next) => {
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
  });

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    success: false,
    message,
    ...(config.env === 'development' && {
      error: err.message,
      stack: err.stack,
    }),
  });
});

module.exports = app;
