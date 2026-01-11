// ============================================
// DentaMate Auth & User Service - Entry Point
// ============================================

const app = require('./app');
const config = require('./config/config');
const logger = require('./utils/logger');
const { connectDB } = require('./database/mongodb');

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    const server = app.listen(config.port, () => {
      logger.info('='.repeat(60));
      logger.info(`🚀 ${config.serviceName} started successfully`);
      logger.info('='.repeat(60));
      logger.info(`📍 Environment: ${config.env}`);
      logger.info(`🌐 Port: ${config.port}`);
      logger.info(`🔗 URL: http://localhost:${config.port}`);
      logger.info(`❤️  Health: http://localhost:${config.port}/health`);
      logger.info(`🔐 Auth: http://localhost:${config.port}/auth`);
      logger.info(`💾 Database: ${config.mongodb.uri.split('@')[1] || 'Connected'}`);
      logger.info('='.repeat(60));
    });

    // Graceful shutdown
    const gracefulShutdown = (signal) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);

      server.close(() => {
        logger.info('✅ HTTP server closed');
        logger.info('👋 Process terminated');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('⚠️  Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
