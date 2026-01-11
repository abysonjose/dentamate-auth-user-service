// ============================================
// Authentication Routes
// ============================================

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const {
  validateRegister,
  validateLogin,
  validateRefreshToken,
} = require('../middleware/validation.middleware');

/**
 * POST /auth/register
 * Register new user
 */
router.post('/register', validateRegister, authController.register);

/**
 * POST /auth/login
 * Login user
 */
router.post('/login', validateLogin, authController.login);

/**
 * POST /auth/verify
 * Verify JWT token
 */
router.post('/verify', authenticate, authController.verifyToken);

/**
 * POST /auth/refresh
 * Refresh access token
 */
router.post('/refresh', validateRefreshToken, authController.refreshAccessToken);

/**
 * POST /auth/logout
 * Logout user
 */
router.post('/logout', authController.logout);

/**
 * GET /auth/me
 * Get current user profile
 */
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;
