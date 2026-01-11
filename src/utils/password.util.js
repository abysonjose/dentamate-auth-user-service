// ============================================
// Password Utility Functions
// ============================================

const config = require('../config/config');

/**
 * Validate password against policy
 */
const validatePassword = (password) => {
  const errors = [];
  const policy = config.password;

  // Check minimum length
  if (password.length < policy.minLength) {
    errors.push(`Password must be at least ${policy.minLength} characters long`);
  }

  // Check uppercase requirement
  if (policy.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  // Check lowercase requirement
  if (policy.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  // Check number requirement
  if (policy.requireNumber && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  // Check special character requirement
  if (policy.requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Generate password strength score
 */
const getPasswordStrength = (password) => {
  let strength = 0;

  // Length
  if (password.length >= 8) strength += 1;
  if (password.length >= 12) strength += 1;
  if (password.length >= 16) strength += 1;

  // Character types
  if (/[a-z]/.test(password)) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/\d/.test(password)) strength += 1;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1;

  // Complexity
  if (/[a-z].*[A-Z]|[A-Z].*[a-z]/.test(password)) strength += 1;
  if (/\d.*[!@#$%^&*(),.?":{}|<>]|[!@#$%^&*(),.?":{}|<>].*\d/.test(password)) strength += 1;

  return {
    score: Math.min(strength, 5),
    label: ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][Math.min(strength, 5)],
  };
};

module.exports = {
  validatePassword,
  getPasswordStrength,
};
