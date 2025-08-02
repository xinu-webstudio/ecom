import { purchaseReward } from "../models/reward.model";
import { User } from "../models/user.model";
import { IOrder } from "../types/order.types";
import {
  PointTransaction,
  PointTransactionType,
  PointTransactionSource,
  IPointTransactionDocument
} from "../models/pointTransaction.model";
import { Types } from "mongoose";

export interface ILoyaltyPointCalculationResult {
  pointsEarned: number;
  cashEquivalent: number;
  rewardRule: any;
  orderAmount: number;
}

export class LoyaltyPointCalculationService {
  /**
   * Calculate loyalty points for a completed order
   */
  static async calculateLoyaltyPoints(
    order: IOrder,
    userId: string
  ): Promise<ILoyaltyPointCalculationResult> {
    // Get active purchase reward rule
    const activeReward = await purchaseReward.findOne({ isActive: true });
    
    if (!activeReward) {
      return {
        pointsEarned: 0,
        cashEquivalent: 0,
        rewardRule: null,
        orderAmount: order.totalAmount
      };
    }

    // Calculate points based on the reward rule
    // Points earned per cash spent
    const pointsEarned = Math.floor(
      (order.totalAmount / activeReward.earned.cash) * activeReward.earned.point
    );

    // Calculate cash equivalent of points earned
    const cashEquivalent = 
      (pointsEarned / activeReward.equivalence.point) * activeReward.equivalence.cash;

    return {
      pointsEarned,
      cashEquivalent,
      rewardRule: activeReward,
      orderAmount: order.totalAmount
    };
  }

  /**
   * Award loyalty points to a user with transaction tracking
   */
  static async awardLoyaltyPoints(
    userId: string,
    pointsToAward: number,
    source: {
      type: PointTransactionSource;
      id?: string | Types.ObjectId;
    },
    description: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    if (pointsToAward <= 0) {
      return;
    }

    // Update user's loyalty points
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $inc: { loyaltyPoints: pointsToAward }
      },
      { new: true }
    );

    if (!updatedUser) {
      throw new Error(`User with ID ${userId} not found`);
    }

    // Create transaction record
    await PointTransaction.create({
      user: new Types.ObjectId(userId),
      transactionType: PointTransactionType.EARNED,
      points: pointsToAward,
      source: {
        type: source.type,
        id: source.id ? new Types.ObjectId(source.id.toString()) : undefined
      },
      description,
      balanceAfter: updatedUser.loyaltyPoints,
      metadata: metadata || {}
    });
  }

  /**
   * Calculate and award loyalty points for an order
   */
  static async processOrderLoyaltyPoints(
    order: IOrder,
    userId: string
  ): Promise<ILoyaltyPointCalculationResult> {
    const calculation = await this.calculateLoyaltyPoints(order, userId);

    if (calculation.pointsEarned > 0) {
      await this.awardLoyaltyPoints(
        userId,
        calculation.pointsEarned,
        {
          type: PointTransactionSource.ORDER,
          id: order._id
        },
        `Points earned from order #${order._id}`,
        {
          orderAmount: order.totalAmount,
          pointsRate: calculation.rewardRule ? {
            earnedPoint: calculation.rewardRule.earned.point,
            earnedCash: calculation.rewardRule.earned.cash
          } : null
        }
      );
    }

    return calculation;
  }

  /**
   * Get user's current loyalty points
   */
  static async getUserLoyaltyPoints(userId: string): Promise<number> {
    const user = await User.findById(userId).select('loyaltyPoints');
    return user?.loyaltyPoints || 0;
  }

  /**
   * Calculate cash value of loyalty points
   */
  static async calculatePointsCashValue(points: number): Promise<number> {
    const activeReward = await purchaseReward.findOne({ isActive: true });
    
    if (!activeReward || points <= 0) {
      return 0;
    }

    return (points / activeReward.equivalence.point) * activeReward.equivalence.cash;
  }

  /**
   * Validate if user has enough points for redemption
   */
  static async validatePointsForRedemption(
    userId: string,
    pointsToRedeem: number
  ): Promise<{ valid: boolean; currentPoints: number; message?: string }> {
    // Check if user exists first
    const user = await User.findById(userId);
    if (!user) {
      throw new Error(`User with ID ${userId} not found`);
    }

    const currentPoints = user.loyaltyPoints || 0;

    if (pointsToRedeem <= 0) {
      return {
        valid: false,
        currentPoints,
        message: "Points to redeem must be greater than 0"
      };
    }

    if (currentPoints < pointsToRedeem) {
      return {
        valid: false,
        currentPoints,
        message: `Insufficient points. You have ${currentPoints} points but need ${pointsToRedeem}`
      };
    }

    return {
      valid: true,
      currentPoints
    };
  }

  /**
   * Redeem loyalty points (deduct from user account) with transaction tracking
   */
  static async redeemLoyaltyPoints(
    userId: string,
    pointsToRedeem: number,
    source: {
      type: PointTransactionSource;
      id?: string | Types.ObjectId;
    },
    description: string,
    metadata?: Record<string, any>
  ): Promise<{ success: boolean; remainingPoints: number; message?: string }> {
    const validation = await this.validatePointsForRedemption(userId, pointsToRedeem);

    if (!validation.valid) {
      return {
        success: false,
        remainingPoints: validation.currentPoints,
        message: validation.message
      };
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $inc: { loyaltyPoints: -pointsToRedeem }
      },
      { new: true }
    );

    if (!updatedUser) {
      throw new Error(`User with ID ${userId} not found`);
    }

    // Create transaction record for redemption
    await PointTransaction.create({
      user: new Types.ObjectId(userId),
      transactionType: PointTransactionType.REDEEMED,
      points: -pointsToRedeem, // Negative for redemption
      source: {
        type: source.type,
        id: source.id ? new Types.ObjectId(source.id.toString()) : undefined
      },
      description,
      balanceAfter: updatedUser.loyaltyPoints,
      metadata: metadata || {}
    });

    return {
      success: true,
      remainingPoints: updatedUser.loyaltyPoints || 0
    };
  }

  /**
   * Get user's point transaction history
   */
  static async getUserPointHistory(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      transactionType?: PointTransactionType;
      startDate?: Date;
      endDate?: Date;
    } = {}
  ): Promise<IPointTransactionDocument[]> {
    return PointTransaction.getUserTransactionHistory(userId, options);
  }

  /**
   * Get user's point transaction summary
   */
  static async getUserPointSummary(userId: string): Promise<any[]> {
    return PointTransaction.getUserTransactionSummary(userId);
  }

  /**
   * Award referral points with transaction tracking
   */
  static async awardReferralPoints(
    userId: string,
    points: number,
    referredUserId: string
  ): Promise<void> {
    if (points <= 0) {
      return;
    }

    await this.awardLoyaltyPoints(
      userId,
      points,
      {
        type: PointTransactionSource.REFERRAL,
        id: referredUserId
      },
      `Referral bonus for referring user ${referredUserId}`,
      {
        referredUser: referredUserId,
        referralType: 'user_referral'
      }
    );
  }

  /**
   * Manually adjust user points (admin function)
   */
  static async adjustUserPoints(
    userId: string,
    pointsAdjustment: number,
    reason: string,
    adminId?: string
  ): Promise<void> {
    if (pointsAdjustment === 0) {
      return;
    }

    const transactionType = pointsAdjustment > 0
      ? PointTransactionType.EARNED
      : PointTransactionType.ADJUSTED;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $inc: { loyaltyPoints: pointsAdjustment }
      },
      { new: true }
    );

    if (!updatedUser) {
      throw new Error(`User with ID ${userId} not found`);
    }

    // Create transaction record
    await PointTransaction.create({
      user: new Types.ObjectId(userId),
      transactionType,
      points: pointsAdjustment,
      source: {
        type: PointTransactionSource.MANUAL,
        id: adminId ? new Types.ObjectId(adminId) : undefined
      },
      description: `Manual adjustment: ${reason}`,
      balanceAfter: updatedUser.loyaltyPoints,
      metadata: {
        adjustmentReason: reason,
        adminId: adminId || null,
        adjustmentType: 'manual'
      }
    });
  }
}
