import mongoose, { model, Schema, Document, Model } from "mongoose";
import constants from "../constants";

// Point Usage Configuration Interface
export interface IPointUsageConfig extends Document {
  isEnabled: boolean;
  minimumPointsRequired: number;
  maximumPointsPerOrder: number;
  maximumUsagePercentage: number; // Percentage of order total that can be paid with points
  minimumOrderAmount: number; // Minimum order amount to use points
  pointsToSkipDeliveryFee: number; // Points required to waive delivery fee
  allowPartialPayment: boolean; // Allow using points for partial payment
  createdAt: Date;
  updatedAt: Date;
}

// Interface for static methods
interface IPointUsageConfigModel extends Model<IPointUsageConfig> {
  getActiveConfig(): Promise<IPointUsageConfig | null>;
  ensureDefaultConfig(): Promise<IPointUsageConfig>;
}

const pointUsageConfigSchema = new Schema<IPointUsageConfig>({
  isEnabled: {
    type: Boolean,
    default: true,
    required: true,
  },
  minimumPointsRequired: {
    type: Number,
    default: 10,
    min: 1,
    required: true,
  },
  maximumPointsPerOrder: {
    type: Number,
    default: 10000,
    min: 1,
    required: true,
  },
  maximumUsagePercentage: {
    type: Number,
    default: 50, // 50% of order total
    min: 1,
    max: 100,
    required: true,
  },
  minimumOrderAmount: {
    type: Number,
    default: 100, // Minimum ₹100 order to use points
    min: 0,
    required: true,
  },
  pointsToSkipDeliveryFee: {
    type: Number,
    default: 500, // 500 points to skip delivery fee
    min: 0,
    required: true,
  },
  allowPartialPayment: {
    type: Boolean,
    default: true,
    required: true,
  },
}, {
  timestamps: true,
});

// Ensure only one active configuration exists
pointUsageConfigSchema.index({ isEnabled: 1 }, { 
  unique: true, 
  partialFilterExpression: { isEnabled: true } 
});

// Static method to get active configuration
pointUsageConfigSchema.statics.getActiveConfig = async function(): Promise<IPointUsageConfig | null> {
  return await this.findOne({ isEnabled: true });
};

// Static method to create default configuration if none exists
pointUsageConfigSchema.statics.ensureDefaultConfig = async function(): Promise<IPointUsageConfig> {
  const existingConfig = await this.findOne({ isEnabled: true });
  
  if (!existingConfig) {
    return await this.create({
      isEnabled: true,
      minimumPointsRequired: 10,
      maximumPointsPerOrder: 10000,
      maximumUsagePercentage: 50,
      minimumOrderAmount: 100,
      pointsToSkipDeliveryFee: 500,
      allowPartialPayment: true,
    });
  }
  
  return existingConfig;
};

// Pre-save hook to ensure only one active configuration
pointUsageConfigSchema.pre('save', async function(next) {
  if (this.isEnabled && this.isModified('isEnabled')) {
    // Disable all other configurations
    await (this.constructor as any).updateMany(
      { _id: { $ne: this._id }, isEnabled: true },
      { isEnabled: false }
    );
  }
  next();
});

export const PointUsageConfig = model<IPointUsageConfig, IPointUsageConfigModel>(
  `${constants.DB.REWARD}_pointUsageConfig`,
  pointUsageConfigSchema
);
