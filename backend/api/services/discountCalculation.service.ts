import { Types } from "mongoose";
import { DiscountRule } from "../models/discountRule.model";
import { OrderDiscount } from "../models/orderDiscount.model";
import { Order } from "../models/order.model";
import { User } from "../models/user.model";
import { IDiscountCalculationResult, IDiscountConditions, IDiscountRule } from "../types/discount.types";
import constants from "../constants";

export class DiscountCalculationService {
  
  /**
   * Calculate applicable discounts for an order
   */
  static async calculateDiscounts(
    userId: string,
    orderValue: number,
    categories: string[] = [],
    products: string[] = []
  ): Promise<IDiscountCalculationResult> {
    
    // Get user information
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Get user's order count
    const userOrderCount = await Order.countDocuments({ customer: userId });

    // Prepare conditions for discount evaluation
    const conditions: IDiscountConditions = {
      userId: new Types.ObjectId(userId),
      orderValue,
      categories: categories.map(id => new Types.ObjectId(id)),
      products: products.map(id => new Types.ObjectId(id)),
      userRole: user.role,
      isNewUser: userOrderCount === 0,
      userOrderCount,
    };

    // Get all applicable discount rules
    const applicableRules = await DiscountRule.getApplicableRules(conditions);

    // Calculate discounts for each applicable rule
    const applicableDiscounts = await Promise.all(
      applicableRules.map(async (rule) => {
        const userUsage = await OrderDiscount.getUserDiscountUsage(userId, rule._id.toString());
        
        // Check per-user usage limit
        if (rule.limitations.maxUsagePerUser && userUsage >= rule.limitations.maxUsagePerUser) {
          return null;
        }

        const calculatedDiscount = this.calculateDiscountAmount(rule, orderValue);
        
        return {
          rule,
          calculatedDiscount,
          reason: this.getDiscountReason(rule, conditions),
        };
      })
    );

    // Filter out null results
    const validDiscounts = applicableDiscounts.filter(discount => discount !== null);

    // Find the best discount (highest discount amount, then by priority)
    const bestDiscount = validDiscounts.length > 0 ? validDiscounts.reduce((best, current) => {
      if (!best) return current;

      if (current.calculatedDiscount > best.calculatedDiscount) {
        return current;
      } else if (current.calculatedDiscount === best.calculatedDiscount) {
        return current.rule.priority > best.rule.priority ? current : best;
      }

      return best;
    }) : null;

    const totalDiscountAmount = bestDiscount ? bestDiscount.calculatedDiscount : 0;
    const finalAmount = Math.max(0, orderValue - totalDiscountAmount);

    return {
      applicableDiscounts: validDiscounts,
      bestDiscount,
      totalOriginalAmount: orderValue,
      totalDiscountAmount,
      finalAmount,
    };
  }

  /**
   * Calculate the discount amount based on rule type
   */
  private static calculateDiscountAmount(rule: IDiscountRule, orderValue: number): number {
    let discount = 0;

    if (rule.discountType === constants.DISCOUNT_TYPE.PERCENTAGE) {
      discount = (orderValue * rule.discountValue) / 100;
      
      // Apply maximum discount cap if specified
      if (rule.limitations.maxDiscountAmount && discount > rule.limitations.maxDiscountAmount) {
        discount = rule.limitations.maxDiscountAmount;
      }
    } else if (rule.discountType === constants.DISCOUNT_TYPE.FIXED_AMOUNT) {
      discount = Math.min(rule.discountValue, orderValue);
    }

    return Math.round(discount * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Generate a human-readable reason for the discount
   */
  private static getDiscountReason(rule: IDiscountRule, conditions: IDiscountConditions): string {
    switch (rule.type) {
      case constants.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS:
        if (rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY) {
          return `Free delivery for first ${rule.conditions.orderCount} orders`;
        }
        return `First ${rule.conditions.orderCount} orders discount`;

      case constants.DISCOUNT_RULE_TYPE.MINIMUM_ORDER_VALUE:
        if (rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY) {
          return `Free delivery for orders above ₹${rule.conditions.minOrderValue}`;
        }
        return `Minimum order value discount (₹${rule.conditions.minOrderValue})`;

      case constants.DISCOUNT_RULE_TYPE.CATEGORY_BASED:
        if (rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY) {
          return `Free delivery for category-based orders`;
        }
        return `Category-based discount`;

      case constants.DISCOUNT_RULE_TYPE.PRODUCT_BASED:
        if (rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY) {
          return `Free delivery for product-based orders`;
        }
        return `Product-based discount`;

      case constants.DISCOUNT_RULE_TYPE.USER_BASED:
        if (rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY) {
          return `Free delivery for user role-based orders`;
        }
        return `User role-based discount`;

      default:
        return rule.name;
    }
  }

  /**
   * Check if a discount rule provides free delivery
   */
  static isFreeDeliveryDiscount(rule: IDiscountRule): boolean {
    return rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY;
  }

  /**
   * Apply discount to an order and create discount record
   */
  static async applyDiscountToOrder(
    orderId: string,
    discountRule: IDiscountRule,
    calculatedDiscount: number,
    originalAmount: number
  ): Promise<void> {
    const finalAmount = originalAmount - calculatedDiscount;

    // Create order discount record
    await OrderDiscount.create({
      order: orderId,
      discountRule: discountRule._id,
      discountType: discountRule.discountType,
      discountValue: discountRule.discountValue,
      calculatedDiscount,
      originalAmount,
      finalAmount,
    });

    // Update discount rule usage count
    await DiscountRule.findByIdAndUpdate(
      discountRule._id,
      { $inc: { "limitations.currentUsage": 1 } }
    );
  }

  /**
   * Get discount summary for an order
   */
  static async getOrderDiscountSummary(orderId: string) {
    const discounts = await OrderDiscount.getDiscountsByOrder(orderId);
    
    const totalDiscount = discounts.reduce((sum, discount) => sum + discount.calculatedDiscount, 0);
    
    return {
      discounts,
      totalDiscount,
      discountCount: discounts.length,
    };
  }
}
