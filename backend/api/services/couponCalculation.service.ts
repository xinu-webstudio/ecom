import { Coupon, ICoupon } from "../models/coupons.model";
import { User } from "../models/user.model";
import { Order } from "../models/order.model";

interface ICouponValidationResult {
  valid: boolean;
  message?: string;
  coupon?: ICoupon;
}

interface ICouponApplicationResult {
  totalCouponDiscount: number;
  invalidCoupons: { couponId: string; reason: string }[];
}

export class CouponCalculationService {
  /**
   * Validate a single coupon for a user and order
   */
  static async validateCoupon(
    couponId: string,
    userId: string,
    orderAmount: number
  ): Promise<ICouponValidationResult> {
    try {
      // Get coupon details
      const coupon = await Coupon.findById(couponId);
      if (!coupon) {
        return {
          valid: false,
          message: "Coupon not found",
        };
      }

      // Check if coupon is active
      if (coupon.status !== "active") {
        return {
          valid: false,
          message: "Coupon is not active",
        };
      }

      // Check if coupon has expired
      if (new Date() > coupon.expiresOn) {
        return {
          valid: false,
          message: "Coupon has expired",
        };
      }

      // Check minimum purchase requirement
      if (orderAmount < coupon.minPurchase) {
        return {
          valid: false,
          message: `Minimum purchase of ₹${coupon.minPurchase} required`,
        };
      }

      // Check global usage limit
      const totalUsage = await Order.countDocuments({
        "billDetails.coupon": couponId,
      });

      if (totalUsage >= coupon.maxUsage) {
        return {
          valid: false,
          message: "Coupon usage limit exceeded",
        };
      }

      // Check per-user usage limit
      const userUsage = await Order.countDocuments({
        customer: userId,
        "billDetails.coupon": couponId,
      });

      if (userUsage >= coupon.perUserLimit) {
        return {
          valid: false,
          message: "You have reached the usage limit for this coupon",
        };
      }

      return {
        valid: true,
        coupon,
      };
    } catch (error) {
      console.error("Error validating coupon:", error);
      return {
        valid: false,
        message: "Error validating coupon",
      };
    }
  }

  /**
   * Calculate discount amount for a coupon
   */
  static calculateCouponDiscount(coupon: ICoupon, orderAmount: number): number {
    let discount = 0;

    if (coupon.couponType === "percentage") {
      discount = (orderAmount * coupon.value) / 100;
    } else if (coupon.couponType === "amount") {
      discount = Math.min(coupon.value, orderAmount);
    }

    return Math.round(discount * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Process multiple coupons for an order
   */
  static async processCoupons(
    couponIds: string[],
    userId: string,
    orderAmount: number
  ): Promise<ICouponApplicationResult> {
    const invalidCoupons: { couponId: string; reason: string }[] = [];
    let totalCouponDiscount = 0;
    let remainingAmount = orderAmount;

    for (const couponId of couponIds) {
      const validation = await this.validateCoupon(
        couponId,
        userId,
        remainingAmount
      );

      if (!validation.valid || !validation.coupon) {
        invalidCoupons.push({
          couponId,
          reason: validation.message || "Invalid coupon",
        });
        continue;
      }

      const calculatedDiscount = this.calculateCouponDiscount(
        validation.coupon,
        remainingAmount
      );

      if (calculatedDiscount > 0) {
        totalCouponDiscount += calculatedDiscount;
        remainingAmount = Math.max(0, remainingAmount - calculatedDiscount);
      }
    }

    return {
      totalCouponDiscount,
      invalidCoupons,
    };
  }
}
