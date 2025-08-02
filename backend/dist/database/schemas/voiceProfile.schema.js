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
const VoiceProfileSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    voiceSignature: {
        type: String,
        required: true,
        select: false // Don't include in regular queries for security
    },
    voiceCommands: [{
            command: {
                type: String,
                required: true
            },
            frequency: {
                type: Number,
                default: 1
            },
            lastUsed: {
                type: Date,
                default: Date.now
            }
        }],
    preferences: {
        language: {
            type: String,
            default: 'en-US'
        },
        speechRate: {
            type: Number,
            default: 1.0,
            min: 0.5,
            max: 2.0
        },
        volume: {
            type: Number,
            default: 0.8,
            min: 0.0,
            max: 1.0
        },
        voiceGender: {
            type: String,
            enum: ['male', 'female', 'neutral'],
            default: 'neutral'
        }
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});
// Index for faster queries
VoiceProfileSchema.index({ userId: 1 });
VoiceProfileSchema.index({ 'voiceCommands.command': 1 });
exports.default = mongoose_1.default.model('VoiceProfile', VoiceProfileSchema);
