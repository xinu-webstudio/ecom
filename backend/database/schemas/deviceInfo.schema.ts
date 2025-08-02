import mongoose, { Schema, Document } from 'mongoose';
import {
  DeviceInfo,
  SecurityMetrics,
} from '../../api/utilities/deviceInfo.utility';

export interface IDeviceInfo extends Document {
  // Device identification (primary key for fast lookups)
  deviceFingerprint: string;

  // Core device information (frequently queried)
  deviceType: 'mobile' | 'tablet' | 'desktop' | 'unknown';
  platform?: string;
  browser?: {
    name?: string;
    version?: string;
  };

  // Network Information (essential for security)
  ipAddress: string;
  lastIpAddress?: string; // Track IP changes

  // User association (for user-device relationship queries)
  userId?: mongoose.Types.ObjectId;

  // Security and trust (frequently used for access control)
  isTrusted: boolean;
  isBlocked: boolean;
  riskScore: number; // 0-100, cached for fast access
  trustScore: number; // 0-100, cached for fast access

  // Usage tracking (optimized for analytics)
  firstSeen: Date;
  lastSeen: Date;
  totalRequests: number;
  successfulAuths: number;
  failedAuths: number;

  // Minimal essential data (reduce document size)
  userAgent: string;
  lastLocation?: {
    country?: string;
    city?: string;
  };

  // Security flags (for quick filtering)
  securityFlags: {
    isVpn: boolean;
    isProxy: boolean;
    isTor: boolean;
    isBot: boolean;
  };

  // Block management
  blockReason?: string;
  blockedAt?: Date;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

// Authentication logging will be handled via file-based logging system
// No database storage for authentication logs to improve performance

// Optimized Device Information Schema for fast queries
const deviceInfoSchema = new Schema<IDeviceInfo>(
  {
    // Primary identifier - unique index for fastest lookups
    deviceFingerprint: {
      type: String,
      required: true,
      unique: true,
    },

    // Core device info - frequently queried fields
    deviceType: {
      type: String,
      enum: ['mobile', 'tablet', 'desktop', 'unknown'],
      required: true,
      default: 'unknown',
      index: true, // For device type analytics
    },
    platform: {
      type: String,
      index: true, // For platform-specific queries
    },
    browser: {
      name: String,
      version: String,
    },

    // Network information - essential for security
    ipAddress: {
      type: String,
      required: true,
      index: true, // For IP-based queries
    },
    lastIpAddress: String,

    // User association - critical for user-device relationships
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      sparse: true,
      index: true, // For user device lookups
    },

    // Security and trust - frequently used for access control
    isTrusted: {
      type: Boolean,
      default: false,
      index: true, // For trusted device queries
    },
    isBlocked: {
      type: Boolean,
      default: false,
      index: true, // For blocked device queries
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
      index: true, // For risk-based queries
    },
    trustScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
      index: true, // For trust-based queries
    },

    // Usage tracking - optimized for analytics
    firstSeen: {
      type: Date,
      default: Date.now,
      index: true, // For time-based analytics
    },
    lastSeen: {
      type: Date,
      default: Date.now,
      index: true, // For activity tracking
    },
    totalRequests: {
      type: Number,
      default: 1,
      min: 0,
    },
    successfulAuths: {
      type: Number,
      default: 0,
      min: 0,
    },
    failedAuths: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Essential data only
    userAgent: {
      type: String,
      required: true,
    },
    lastLocation: {
      country: String,
      city: String,
    },

    // Security flags for quick filtering
    securityFlags: {
      isVpn: {
        type: Boolean,
        default: false,
      },
      isProxy: {
        type: Boolean,
        default: false,
      },
      isTor: {
        type: Boolean,
        default: false,
      },
      isBot: {
        type: Boolean,
        default: false,
      },
    },

    // Block management
    blockReason: String,
    blockedAt: Date,
  },
  {
    timestamps: true,
    collection: 'deviceinfo',
  }
);

// Authentication logging moved to file-based system for better performance

// Optimized indexes for fast queries
// Primary lookup index - most important for authentication
deviceInfoSchema.index({ deviceFingerprint: 1 }); // Already unique, but explicit

// User-device relationship queries
deviceInfoSchema.index({ userId: 1, lastSeen: -1 }); // User's devices by activity
deviceInfoSchema.index({ userId: 1, isTrusted: 1 }); // User's trusted devices

// Security and access control queries
deviceInfoSchema.index({ isBlocked: 1, riskScore: -1 }); // Blocked devices by risk
deviceInfoSchema.index({ isTrusted: 1, trustScore: -1 }); // Trusted devices by trust level
deviceInfoSchema.index({ riskScore: -1, lastSeen: -1 }); // High-risk devices by activity

// Network security queries
deviceInfoSchema.index({ ipAddress: 1, lastSeen: -1 }); // IP-based device tracking
deviceInfoSchema.index({
  'securityFlags.isVpn': 1,
  'securityFlags.isProxy': 1,
}); // VPN/Proxy detection

// Analytics and monitoring queries
deviceInfoSchema.index({ deviceType: 1, platform: 1 }); // Device analytics
deviceInfoSchema.index({ firstSeen: -1 }); // New device tracking
deviceInfoSchema.index({ lastSeen: -1 }); // Activity monitoring

// Compound index for authentication flow optimization
deviceInfoSchema.index({
  deviceFingerprint: 1,
  isBlocked: 1,
  isTrusted: 1,
}); // Fast auth decision making

export const DeviceInfoModel = mongoose.model<IDeviceInfo>(
  'DeviceInfo',
  deviceInfoSchema
);
