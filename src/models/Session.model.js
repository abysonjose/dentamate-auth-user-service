// ============================================
// Session Model
// ============================================

const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    // User Reference
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    
    // Clinic Reference (for multi-tenant)
    clinicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
    },
    
    // Token Information
    refreshToken: {
      type: String,
      required: true,
      unique: true,
    },
    accessToken: {
      type: String,
    },
    
    // Session Metadata
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
    device: {
      type: String,
    },
    browser: {
      type: String,
    },
    os: {
      type: String,
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    
    // Expiration
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    
    // Last Activity
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
sessionSchema.index({ userId: 1, isActive: 1 });
sessionSchema.index({ refreshToken: 1 });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index for auto-deletion

// Method to check if session is expired
sessionSchema.methods.isExpired = function() {
  return this.expiresAt < Date.now();
};

// Method to update last activity
sessionSchema.methods.updateActivity = function() {
  this.lastActivityAt = Date.now();
  return this.save();
};

const Session = mongoose.model('Session', sessionSchema);

module.exports = Session;
