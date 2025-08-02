import mongoose, { Schema, Document } from 'mongoose';
import constants from "../constants";

// Enum for Coupon Type
enum CouponType {
  Percentage = 'percentage',
  FixedAmount = 'amount',
}

// Enum for Coupon Status
enum CouponStatus {
  Active = 'active',
  Inactive = 'inactive',
}

// Interface for Coupon Document
interface ICoupon extends Document {
  couponCode: string;
  couponType: CouponType;
  value: number; 
  minPurchase: number; 
  maxUsage: number;
  perUserLimit: number;
  expiresOn: Date; 
  status: CouponStatus; 
  productRestrictions: string[]; 
  createdAt: Date;
  updatedAt: Date;
}

// Coupon Schema Definition
const couponSchema = new Schema<ICoupon>(
  {
    couponCode: { type: String, required: true, unique: true },
    couponType: { type: String, enum: Object.values(CouponType), required: true },
    value: { type: Number, required: true },
    minPurchase: { type: Number, default: 0 },
    maxUsage: { type: Number, default: 100 },
    perUserLimit: { type: Number, default: 1 },
    expiresOn: { type: Date, required: true },
    status: { type: String, enum: Object.values(CouponStatus), default: CouponStatus.Active },
    productRestrictions: { type: [String] },
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt
);

// Model for Coupon
const Coupon = mongoose.model<ICoupon>(constants.DB.COUPON, couponSchema);

export { Coupon, CouponType, CouponStatus, ICoupon };
