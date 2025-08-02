import mongoose, { Schema, Document } from 'mongoose';
// Import User model to ensure it's registered
import '../../api/models/user.model';

export interface IFacialProfile extends Document {
  userId: mongoose.Types.ObjectId;
  faceDescriptors: (number[] | string)[]; // Array of face descriptor arrays OR string hashes for free version
  faceTemplateHash: string; // Hashed template for quick comparison
  enrollmentPhotos: {
    photoId: string;
    quality: number;
    timestamp: Date;
  }[];
  securitySettings: {
    requireLiveness: boolean;
    confidenceThreshold: number;
    maxAttempts: number;
  };
  loginHistory: {
    timestamp: Date;
    confidence: number;
    ipAddress: string;
    userAgent: string;
    success: boolean;
  }[];
  isActive: boolean;
  lastLogin: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FacialProfileSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
      unique: true,
    },
    faceDescriptors: {
      type: [Schema.Types.Mixed], // Mixed type to support both number arrays and strings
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
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
FacialProfileSchema.index({ userId: 1 });
FacialProfileSchema.index({ 'loginHistory.timestamp': -1 });
FacialProfileSchema.index({ isActive: 1 });

export default mongoose.model<IFacialProfile>(
  'FacialProfile',
  FacialProfileSchema
);
