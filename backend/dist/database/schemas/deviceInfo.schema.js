"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceInfoModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// Authentication logging will be handled via file-based logging system
// No database storage for authentication logs to improve performance
// Optimized Device Information Schema for fast queries
const deviceInfoSchema = new mongoose_1.Schema({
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
        type: mongoose_1.default.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
    collection: 'deviceinfo',
});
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
exports.DeviceInfoModel = mongoose_1.default.model('DeviceInfo', deviceInfoSchema);
