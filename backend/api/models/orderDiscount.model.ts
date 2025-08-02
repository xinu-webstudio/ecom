import mongoose, { Model, Schema } from "mongoose";
import { IOrderDiscount } from "../types/discount.types";
import constants from "../constants";

interface OrderDiscountModel extends Model<IOrderDiscount> {
  getDiscountsByOrder(orderId: string): Promise<IOrderDiscount[]>;
  getDiscountsByRule(ruleId: string): Promise<IOrderDiscount[]>;
  getUserDiscountUsage(userId: string, ruleId: string): Promise<number>;
}

const orderDiscountSchema = new Schema<IOrderDiscount>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.ORDER,
      required: true,
    },
    discountRule: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.DISCOUNT_RULE,
      required: true,
    },
    discountType: {
      type: String,
      required: true,
      enum: Object.values(constants.DISCOUNT_TYPE),
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0,
    },
    calculatedDiscount: {
      type: Number,
      required: true,
      min: 0,
    },
    originalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    finalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
orderDiscountSchema.index({ order: 1 });
orderDiscountSchema.index({ discountRule: 1 });
orderDiscountSchema.index({ appliedAt: -1 });

// Static methods
orderDiscountSchema.statics.getDiscountsByOrder = function(orderId: string): Promise<IOrderDiscount[]> {
  return this.find({ order: orderId })
    .populate('discountRule')
    .sort({ appliedAt: -1 });
};

orderDiscountSchema.statics.getDiscountsByRule = function(ruleId: string): Promise<IOrderDiscount[]> {
  return this.find({ discountRule: ruleId })
    .populate('order')
    .sort({ appliedAt: -1 });
};

orderDiscountSchema.statics.getUserDiscountUsage = async function(userId: string, ruleId: string): Promise<number> {
  const pipeline = [
    {
      $lookup: {
        from: constants.DB.ORDER,
        localField: 'order',
        foreignField: '_id',
        as: 'orderDetails'
      }
    },
    {
      $unwind: '$orderDetails'
    },
    {
      $match: {
        'orderDetails.customer': new mongoose.Types.ObjectId(userId),
        discountRule: new mongoose.Types.ObjectId(ruleId)
      }
    },
    {
      $count: 'usage'
    }
  ];

  const result = await this.aggregate(pipeline);
  return result.length > 0 ? result[0].usage : 0;
};

export const OrderDiscount = mongoose.model<IOrderDiscount, OrderDiscountModel>(
  constants.DB.ORDER_DISCOUNT,
  orderDiscountSchema
);
