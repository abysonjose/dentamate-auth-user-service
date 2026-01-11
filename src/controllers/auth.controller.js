// ============================================
// Authentication Controller
// ============================================

const User = require('../models/User.model');
const Session = require('../models/Session.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt.util');
const { validatePassword } = require('../utils/password.util');
const logger = require('../utils/logger');

/**
 * Register new user
 * POST /auth/register
 */
const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, role, clinicId } = req.body;

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Password does not meet requirements',
        errors: passwordValidation.errors,
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      phone,
      role: role || 'patient',
      clinicId: clinicId || null,
      isActive: true,
      isEmailVerified: false, // In production, send verification email
    });

    logger.info('User registered successfully', {
      userId: user._id,
      email: user.email,
      role: user.role,
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user._id,
      email: user.email,
      role: user.role,
      clinicId: user.clinicId,
    });

    const refreshToken = generateRefreshToken({
      userId: user._id,
    });

    // Create session
    await Session.create({
      userId: user._id,
      clinicId: user.clinicId,
      refreshToken,
      accessToken,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      isActive: true,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userResponse,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message,
    });
  }
};

/**
 * Login user
 * POST /auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user and include password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check if account is locked
    if (user.isLocked) {
      return res.status(423).json({
        success: false,
        message: 'Account is temporarily locked due to multiple failed login attempts',
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated',
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      // Increment login attempts
      await user.incLoginAttempts();
      
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Reset login attempts on successful login
    await user.resetLoginAttempts();

    logger.info('User logged in successfully', {
      userId: user._id,
      email: user.email,
      role: user.role,
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user._id,
      email: user.email,
      role: user.role,
      clinicId: user.clinicId,
    });

    const refreshToken = generateRefreshToken({
      userId: user._id,
    });

    // Create session
    await Session.create({
      userId: user._id,
      clinicId: user.clinicId,
      refreshToken,
      accessToken,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      isActive: true,
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message,
    });
  }
};

/**
 * Verify token
 * POST /auth/verify
 */
const verifyToken = async (req, res) => {
  try {
    const { userId, email, role, clinicId } = req.user;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Token is valid',
      data: {
        userId,
        email,
        role,
        clinicId,
        isActive: user.isActive,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (error) {
    logger.error('Token verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying token',
      error: error.message,
    });
  }
};

/**
 * Refresh access token
 * POST /auth/refresh
 */
const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    // Find session
    const session = await Session.findOne({
      refreshToken,
      isActive: true,
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      });
    }

    // Check if session is expired
    if (session.isExpired()) {
      await session.updateOne({ isActive: false });
      return res.status(401).json({
        success: false,
        message: 'Session has expired',
      });
    }

    // Find user
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive',
      });
    }

    // Generate new access token
    const newAccessToken = generateAccessToken({
      userId: user._id,
      email: user.email,
      role: user.role,
      clinicId: user.clinicId,
    });

    // Update session
    session.accessToken = newAccessToken;
    await session.updateActivity();

    logger.info('Access token refreshed', {
      userId: user._id,
      sessionId: session._id,
    });

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      message: 'Error refreshing token',
      error: error.message,
    });
  }
};

/**
 * Logout user
 * POST /auth/logout
 */
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const userId = req.user?.userId;

    if (refreshToken) {
      // Deactivate specific session
      await Session.updateOne(
        { refreshToken },
        { isActive: false }
      );
    } else if (userId) {
      // Deactivate all sessions for user
      await Session.updateMany(
        { userId },
        { isActive: false }
      );
    }

    logger.info('User logged out', { userId });

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging out',
      error: error.message,
    });
  }
};

/**
 * Get current user profile
 * GET /auth/me
 */
const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId)
      .populate('clinicId', 'name displayName email phone')
      .select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user profile',
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  verifyToken,
  refreshAccessToken,
  logout,
  getCurrentUser,
};
