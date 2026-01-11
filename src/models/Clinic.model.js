// ============================================
// Clinic Model (Tenant)
// ============================================

const mongoose = require('mongoose');

const clinicSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, 'Clinic name is required'],
      trim: true,
    },
    displayName: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    
    // Contact Information
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    
    // Address
    address: {
      street: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      zipCode: {
        type: String,
        required: true,
      },
      country: {
        type: String,
        required: true,
        default: 'India',
      },
    },
    
    // Business Information
    registrationNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    taxId: {
      type: String,
    },
    
    // Subscription & Billing
    subscriptionPlan: {
      type: String,
      enum: ['free', 'basic', 'professional', 'enterprise'],
      default: 'free',
    },
    subscriptionStatus: {
      type: String,
      enum: ['active', 'inactive', 'suspended', 'trial'],
      default: 'trial',
    },
    subscriptionStartDate: {
      type: Date,
    },
    subscriptionEndDate: {
      type: Date,
    },
    
    // Settings
    settings: {
      timezone: {
        type: String,
        default: 'Asia/Kolkata',
      },
      currency: {
        type: String,
        default: 'INR',
      },
      language: {
        type: String,
        default: 'en',
      },
      workingHours: {
        monday: { start: String, end: String, closed: Boolean },
        tuesday: { start: String, end: String, closed: Boolean },
        wednesday: { start: String, end: String, closed: Boolean },
        thursday: { start: String, end: String, closed: Boolean },
        friday: { start: String, end: String, closed: Boolean },
        saturday: { start: String, end: String, closed: Boolean },
        sunday: { start: String, end: String, closed: Boolean },
      },
    },
    
    // Branding
    logo: {
      type: String,
    },
    primaryColor: {
      type: String,
      default: '#1976d2',
    },
    
    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    
    // Owner
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    
    // Statistics
    totalStaff: {
      type: Number,
      default: 0,
    },
    totalPatients: {
      type: Number,
      default: 0,
    },
    
    // Metadata
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
clinicSchema.index({ name: 1 });
clinicSchema.index({ ownerId: 1 });
clinicSchema.index({ isActive: 1 });
clinicSchema.index({ subscriptionStatus: 1 });

// Virtual for full address
clinicSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  return `${addr.street}, ${addr.city}, ${addr.state} ${addr.zipCode}, ${addr.country}`;
});

const Clinic = mongoose.model('Clinic', clinicSchema);

module.exports = Clinic;
