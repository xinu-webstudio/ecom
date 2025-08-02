import { model, Schema, Types, Document } from "mongoose";
import constants from "../constants";

// Transaction types for loyalty points
export enum PointTransactionType {
  EARNED = "EARNED",
  REDEEMED = "REDEEMED",
  EXPIRED = "EXPIRED",
  ADJUSTED = "ADJUSTED",
  REFUNDED = "REFUNDED"
}

// Source types for point transactions
export enum PointTransactionSource {
  ORDER = "ORDER",
  REFERRAL = "REFERRAL",
  MANUAL = "MANUAL",
  REDEMPTION = "REDEMPTION",
  EXPIRATION = "EXPIRATION",
  REFUND = "REFUND",
  SYSTEM = "SYSTEM"
}

// Interface for Point Transaction
export interface IPointTransaction {
  user: Types.ObjectId;
  transactionType: PointTransactionType;
  points: number; // Positive for earned/refunded, negative for redeemed/expired
  source: {
    type: PointTransactionSource;
    id?: Types.ObjectId; // Optional - Order ID, Referral ID, etc.
  };
  description: string;
  balanceAfter: number; // User's point balance after this transaction
  metadata?: Record<string, any>; // Additional data like order details, referral info, etc.
  createdAt: Date;
  updatedAt: Date;
}

export interface IPointTransactionDocument extends IPointTransaction, Document {}

// Point Transaction Schema
const pointTransactionSchema = new Schema<IPointTransactionDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
      required: true,
      index: true
    },
    transactionType: {
      type: String,
      enum: Object.values(PointTransactionType),
      required: true,
      index: true
    },
    points: {
      type: Number,
      required: true,
      validate: {
        validator: function(value: number) {
          return value !== 0; // Points cannot be zero
        },
        message: 'Points cannot be zero'
      }
    },
    source: {
      type: {
        type: String,
        enum: Object.values(PointTransactionSource),
        required: true
      },
      id: {
        type: Schema.Types.ObjectId,
        required: false // Optional as some transactions might not have a source ID
      }
    },
    description: {
      type: String,
      required: true,
      maxlength: 500
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0 // Balance cannot be negative
    },
    metadata: {
      type: Schema.Types.Mixed, // Flexible field for additional data
      default: {}
    }
  },
  {
    timestamps: true
  }
);

// Add compound indexes
pointTransactionSchema.index({ user: 1, createdAt: -1 });
pointTransactionSchema.index({ user: 1, transactionType: 1, createdAt: -1 });

// Interface for the model with static methods
interface IPointTransactionModel extends Document {
  getUserTransactionHistory(
    userId: string | Types.ObjectId,
    options?: {
      limit?: number;
      offset?: number;
      transactionType?: PointTransactionType;
      startDate?: Date;
      endDate?: Date;
    }
  ): Promise<IPointTransactionDocument[]>;

  getUserTransactionSummary(userId: string | Types.ObjectId): Promise<any[]>;
}

// Static methods for the model
pointTransactionSchema.statics.getUserTransactionHistory = async function(
  userId: string | Types.ObjectId,
  options: {
    limit?: number;
    offset?: number;
    transactionType?: PointTransactionType;
    startDate?: Date;
    endDate?: Date;
  } = {}
) {
  const {
    limit = 50,
    offset = 0,
    transactionType,
    startDate,
    endDate
  } = options;

  const query: any = { user: userId };

  if (transactionType) {
    query.transactionType = transactionType;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = startDate;
    if (endDate) query.createdAt.$lte = endDate;
  }

  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(offset)
    .populate('source.id')
    .lean();
};

pointTransactionSchema.statics.getUserTransactionSummary = async function(userId: string | Types.ObjectId) {
  const pipeline = [
    { $match: { user: new Types.ObjectId(userId.toString()) } },
    {
      $group: {
        _id: '$transactionType',
        totalPoints: { $sum: '$points' },
        count: { $sum: 1 },
        lastTransaction: { $max: '$createdAt' }
      }
    }
  ];

  return this.aggregate(pipeline);
};

// Export the model with static methods
export const PointTransaction = model<IPointTransactionDocument>(
  "PointTransaction",
  pointTransactionSchema
) as any;
