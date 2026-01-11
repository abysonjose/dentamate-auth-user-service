// ============================================
// Health Check Routes
// ============================================

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const config = require('../config/config');
const logger = require('../utils/logger');

/**
 * GET /health
 * Basic health check
 */
router.get('/', (req, res) => {
  const healthCheck = {
    success: true,
    service: config.serviceName,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env,
    version: '1.0.0',
  };

  logger.debug('Health check requested');
  res.status(200).json(healthCheck);
});

/**
 * GET /health/detailed
 * Detailed health check with database status
 */
router.get('/detailed', async (req, res) => {
  try {
    // Check MongoDB connection
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    
    const healthCheck = {
      success: true,
      service: config.serviceName,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.env,
      version: '1.0.0',
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        unit: 'MB',
      },
      database: {
        status: dbStatus,
        name: mongoose.connection.name,
      },
    };

    res.status(200).json(healthCheck);
  } catch (error) {
    logger.error('Detailed health check error:', error);
    res.status(503).json({
      success: false,
      service: config.serviceName,
      status: 'unhealthy',
      error: error.message,
    });
  }
});

/**
 * GET /health/ready
 * Readiness probe
 */
router.get('/ready', async (req, res) => {
  try {
    // Check if database is connected
    const isDbReady = mongoose.connection.readyState === 1;

    if (!isDbReady) {
      return res.status(503).json({
        success: false,
        ready: false,
        message: 'Database not ready',
      });
    }

    res.status(200).json({
      success: true,
      ready: true,
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      ready: false,
      error: error.message,
    });
  }
});

/**
 * GET /health/live
 * Liveness probe
 */
router.get('/live', (req, res) => {
  res.status(200).json({
    success: true,
    alive: true,
  });
});

module.exports = router;
