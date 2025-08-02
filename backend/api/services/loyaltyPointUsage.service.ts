import { Types } from "mongoose";
import { User } from "../models/user.model";
import { PointUsageConfig, IPointUsageConfig } from "../models/pointUsageConfig.model";
import { purchaseReward } from "../models/reward.model";
import { LoyaltyPointCalculationService } from "./loyaltyPointCalculation.service";
import { PointTransactionSource, PointTransactionType } from "../models/pointTransaction.model";

export interface IPointUsageRequest {
  userId: string;
  pointsToUse: number;
  orderAmount: number;
  skipDeliveryFee?: boolean;
}

export interface IPointUsageResult {
  success: boolean;
  message?: string;
  pointsUsed: number;
  discountAmount: number;
  deliveryFeeWaived: boolean;
  remainingPoints: number;
  finalOrderAmount: number;
}

export interface IPointUsageValidation {
  valid: boolean;
  message?: string;
  maxAllowedPoints?: number;
  currentUserPoints?: number;
  config?: IPointUsageConfig;
}

export class LoyaltyPointUsageService {
  /**
   * Validate if points can be used for the given order
   */
  static async validatePointUsage(request: IPointUsageRequest): Promise<IPointUsageValidation> {
    try {
      // Get active configuration
      const config = await PointUsageConfig.getActiveConfig();
      if (!config) {
        return {
          valid: false,
          message: "Point usage configuration not found"
        };
      }

      // Check if point usage is enabled
      if (!config.isEnabled) {
        return {
          valid: false,
          message: "Loyalty point usage is currently disabled"
        };
      }

      // Check minimum order amount
      if (request.orderAmount < config.minimumOrderAmount) {
        return {
          valid: false,
          message: `Minimum order amount of ₹${config.minimumOrderAmount} required to use points`
        };
      }

      // Get user's current points
      const user = await User.findById(request.userId).select('loyaltyPoints');
      if (!user) {
        return {
          valid: false,
          message: "User not found"
        };
      }

      const currentPoints = user.loyaltyPoints || 0;

      // Check if user has minimum required points
      if (currentPoints < config.minimumPointsRequired) {
        return {
          valid: false,
          message: `Minimum ${config.minimumPointsRequired} points required`,
          currentUserPoints: currentPoints
        };
      }

      // Check if user has enough points
      if (currentPoints < request.pointsToUse) {
        return {
          valid: false,
          message: `Insufficient points. You have ${currentPoints} points but requested ${request.pointsToUse}`,
          currentUserPoints: currentPoints
        };
      }

      // Check maximum points per order
      if (request.pointsToUse > config.maximumPointsPerOrder) {
        return {
          valid: false,
          message: `Maximum ${config.maximumPointsPerOrder} points allowed per order`,
          maxAllowedPoints: config.maximumPointsPerOrder
        };
      }

      // Calculate maximum allowed points based on order percentage
      const maxPointsByPercentage = await this.calculateMaxPointsByPercentage(
        request.orderAmount,
        config.maximumUsagePercentage
      );

      if (request.pointsToUse > maxPointsByPercentage) {
        return {
          valid: false,
          message: `Maximum ${maxPointsByPercentage} points allowed for this order (${config.maximumUsagePercentage}% of order value)`,
          maxAllowedPoints: maxPointsByPercentage
        };
      }

      return {
        valid: true,
        currentUserPoints: currentPoints,
        config
      };

    } catch (error: any) {
      console.error('💥 Error validating point usage:', error);
      return {
        valid: false,
        message: "Error validating point usage"
      };
    }
  }

  /**
   * Calculate maximum points that can be used based on order percentage
   */
  static async calculateMaxPointsByPercentage(orderAmount: number, maxPercentage: number): Promise<number> {
    try {
      const activeReward = await purchaseReward.findOne({ isActive: true });
      if (!activeReward) {
        return 0;
      }

      // Calculate maximum discount amount (percentage of order)
      const maxDiscountAmount = (orderAmount * maxPercentage) / 100;

      // Convert discount amount to points
      const maxPoints = Math.floor(
        (maxDiscountAmount / activeReward.equivalence.cash) * activeReward.equivalence.point
      );

      return maxPoints;
    } catch (error) {
      console.error('Error calculating max points by percentage:', error);
      return 0;
    }
  }

  /**
   * Process point usage for an order
   */
  static async processPointUsage(request: IPointUsageRequest): Promise<IPointUsageResult> {
    try {
      // Validate point usage
      const validation = await this.validatePointUsage(request);
      if (!validation.valid) {
        return {
          success: false,
          message: validation.message,
          pointsUsed: 0,
          discountAmount: 0,
          deliveryFeeWaived: false,
          remainingPoints: validation.currentUserPoints || 0,
          finalOrderAmount: request.orderAmount
        };
      }

      const config = validation.config!;
      const currentPoints = validation.currentUserPoints!;

      // Calculate discount amount from points
      const discountAmount = await LoyaltyPointCalculationService.calculatePointsCashValue(request.pointsToUse);

      // Check if delivery fee should be waived
      let deliveryFeeWaived = false;
      if (request.skipDeliveryFee && request.pointsToUse >= config.pointsToSkipDeliveryFee) {
        deliveryFeeWaived = true;
      }

      // Calculate final order amount
      const finalOrderAmount = Math.max(0, request.orderAmount - discountAmount);

      return {
        success: true,
        pointsUsed: request.pointsToUse,
        discountAmount,
        deliveryFeeWaived,
        remainingPoints: currentPoints - request.pointsToUse,
        finalOrderAmount
      };

    } catch (error: any) {
      console.error('Error processing point usage:', error);
      return {
        success: false,
        message: "Error processing point usage",
        pointsUsed: 0,
        discountAmount: 0,
        deliveryFeeWaived: false,
        remainingPoints: 0,
        finalOrderAmount: request.orderAmount
      };
    }
  }

  /**
   * Apply point usage to user account (deduct points and create transaction)
   */
  static async applyPointUsage(
    userId: string, 
    pointsUsed: number, 
    orderId: string,
    discountAmount: number
  ): Promise<{ success: boolean; message?: string }> {
    try {
      if (pointsUsed <= 0) {
        return { success: true };
      }

      // Use the existing redemption service to handle point deduction and transaction creation
      const result = await LoyaltyPointCalculationService.redeemLoyaltyPoints(
        userId,
        pointsUsed,
        {
          type: PointTransactionSource.ORDER,
          id: orderId
        },
        `Points used for order #${orderId} (₹${discountAmount} discount)`,
        {
          orderId,
          discountAmount,
          usageType: 'order_payment'
        }
      );

      return {
        success: result.success,
        message: result.message
      };

    } catch (error: any) {
      console.error('Error applying point usage:', error);
      return {
        success: false,
        message: "Error applying point usage to user account"
      };
    }
  }

  /**
   * Get point usage suggestions for an order
   */
  static async getPointUsageSuggestions(userId: string, orderAmount: number): Promise<{
    canUsePoints: boolean;
    maxPoints: number;
    maxDiscount: number;
    suggestions: Array<{
      points: number;
      discount: number;
      description: string;
    }>;
  }> {
    try {
      const validation = await this.validatePointUsage({
        userId,
        pointsToUse: 1, // Dummy value for validation
        orderAmount
      });

      if (!validation.valid || !validation.config) {
        return {
          canUsePoints: false,
          maxPoints: 0,
          maxDiscount: 0,
          suggestions: []
        };
      }

      const config = validation.config;
      const currentPoints = validation.currentUserPoints || 0;

      // Calculate maximum usable points
      const maxPointsByPercentage = await this.calculateMaxPointsByPercentage(
        orderAmount, 
        config.maximumUsagePercentage
      );
      
      const maxPoints = Math.min(
        currentPoints,
        config.maximumPointsPerOrder,
        maxPointsByPercentage
      );

      const maxDiscount = await LoyaltyPointCalculationService.calculatePointsCashValue(maxPoints);

      // Generate suggestions
      const suggestions = [];
      
      if (maxPoints >= config.pointsToSkipDeliveryFee) {
        const deliveryFeeDiscount = await LoyaltyPointCalculationService.calculatePointsCashValue(config.pointsToSkipDeliveryFee);
        suggestions.push({
          points: config.pointsToSkipDeliveryFee,
          discount: deliveryFeeDiscount,
          description: "Waive delivery fee"
        });
      }

      // Add 25%, 50%, 75%, 100% usage suggestions
      const percentages = [25, 50, 75, 100];
      for (const percentage of percentages) {
        const suggestedPoints = Math.floor((maxPoints * percentage) / 100);
        if (suggestedPoints >= config.minimumPointsRequired) {
          const discount = await LoyaltyPointCalculationService.calculatePointsCashValue(suggestedPoints);
          suggestions.push({
            points: suggestedPoints,
            discount,
            description: `Use ${percentage}% of available points`
          });
        }
      }

      return {
        canUsePoints: maxPoints >= config.minimumPointsRequired,
        maxPoints,
        maxDiscount,
        suggestions: suggestions.slice(0, 4) // Limit to 4 suggestions
      };

    } catch (error) {
      console.error('Error getting point usage suggestions:', error);
      return {
        canUsePoints: false,
        maxPoints: 0,
        maxDiscount: 0,
        suggestions: []
      };
    }
  }
}
