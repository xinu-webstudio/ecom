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
const mongoose_1 = __importStar(require("mongoose"));
// Import User model to ensure it's registered
require("../../api/models/user.model");
const FacialProfileSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'user',
        required: true,
        unique: true,
    },
    faceDescriptors: {
        type: [mongoose_1.Schema.Types.Mixed], // Mixed type to support both number arrays and strings
        required: true,
        select: false, // Don't include in regular queries for security
    },
    faceTemplateHash: {
        type: String,
        required: true,
        select: false,
    },
    enrollmentPhotos: [
        {
            photoId: {
                type: String,
                required: true,
            },
            quality: {
                type: Number,
                required: true,
                min: 0,
                max: 1,
            },
            timestamp: {
                type: Date,
                default: Date.now,
            },
        },
    ],
    securitySettings: {
        requireLiveness: {
            type: Boolean,
            default: true,
        },
        confidenceThreshold: {
            type: Number,
            default: 0.6,
            min: 0.1,
            max: 1.0,
        },
        maxAttempts: {
            type: Number,
            default: 3,
            min: 1,
            max: 10,
        },
    },
    loginHistory: [
        {
            timestamp: {
                type: Date,
                default: Date.now,
            },
            confidence: {
                type: Number,
                required: true,
            },
            ipAddress: {
                type: String,
                required: true,
            },
            userAgent: {
                type: String,
                required: true,
            },
            success: {
                type: Boolean,
                required: true,
            },
        },
    ],
    isActive: {
        type: Boolean,
        default: true,
    },
    lastLogin: {
        type: Date,
    },
}, {
    timestamps: true,
});
// Indexes for performance
FacialProfileSchema.index({ userId: 1 });
FacialProfileSchema.index({ 'loginHistory.timestamp': -1 });
FacialProfileSchema.index({ isActive: 1 });
exports.default = mongoose_1.default.model('FacialProfile', FacialProfileSchema);
