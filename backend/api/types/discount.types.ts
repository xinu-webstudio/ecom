import mongoose, { Types } from "mongoose";

export interface IDiscountRule {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  type: string; // first_n_orders, minimum_order_value, category_based, etc.
  discountType: string; // percentage, fixed_amount, or free_delivery
  discountValue: number;
  conditions: {
    minOrderValue?: number;
    maxOrderValue?: number;
    orderCount?: number; // for first N orders
    categories?: Types.ObjectId[];
    products?: Types.ObjectId[];
    userRoles?: string[];
    newUsersOnly?: boolean;
  };
  limitations: {
    maxUsagePerUser?: number;
    maxTotalUsage?: number;
    currentUsage?: number;
    maxDiscountAmount?: number; // cap for percentage discounts
  };
  validity: {
    startDate: Date;
    endDate?: Date;
    isActive: boolean;
  };
  priority: number; // higher number = higher priority
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderDiscount {
  _id: mongoose.Types.ObjectId;
  order: Types.ObjectId;
  discountRule: Types.ObjectId;
  discountType: string;
  discountValue: number;
  calculatedDiscount: number;
  originalAmount: number;
  finalAmount: number;
  appliedAt: Date;
}

export interface IDiscountCalculationResult {
  applicableDiscounts: {
    rule: IDiscountRule;
    calculatedDiscount: number;
    reason: string;
  }[];
  bestDiscount: {
    rule: IDiscountRule;
    calculatedDiscount: number;
    reason: string;
  } | null;
  totalOriginalAmount: number;
  totalDiscountAmount: number;
  finalAmount: number;
}

export interface IDiscountConditions {
  userId: Types.ObjectId;
  orderValue: number;
  categories: Types.ObjectId[];
  products: Types.ObjectId[];
  userRole: string;
  isNewUser: boolean;
  userOrderCount: number;
}
