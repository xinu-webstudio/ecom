import { Request, Response } from "express";
import { LoyaltyPointCalculationService } from "../services/loyaltyPointCalculation.service";
import { PointTransactionType, PointTransactionSource } from "../models/pointTransaction.model";
import { formatResponse } from "../utilities/formatRes";
import mongoose from "mongoose";
import { IUser } from "../models/user.model";

interface AuthRequest extends Request {
  id: string;
  user: Partial<IUser>;
}

/**
 * Get user's point transaction history
 */
export const getUserPointHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.params.userId || req.id;
    const {
      limit = 50,
      offset = 0,
      transactionType,
      startDate,
      endDate
    } = req.query;

    // Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return formatResponse(res, 400, false, "Invalid user ID");
    }

    // Only allow users to access their own history, unless they're admin
    if (req.id !== userId && req.user?.role !== 'admin' && req.user?.role !== 'superadmin') {
      return formatResponse(res, 403, false, "Access denied");
    }

    const options: any = {
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    };

    if (transactionType && Object.values(PointTransactionType).includes(transactionType as PointTransactionType)) {
      options.transactionType = transactionType as PointTransactionType;
    }

    if (startDate) {
      options.startDate = new Date(startDate as string);
    }

    if (endDate) {
      options.endDate = new Date(endDate as string);
    }

    const history = await LoyaltyPointCalculationService.getUserPointHistory(userId, options);

    formatResponse(res, 200, true, "Point history retrieved successfully", {
      transactions: history,
      pagination: {
        limit: options.limit,
        offset: options.offset,
        total: history.length
      }
    });
  } catch (error: any) {
    console.error("Error getting user point history:", error);
    formatResponse(res, 500, false, "Failed to retrieve point history", error.message);
  }
};

/**
 * Get user's point transaction summary
 */
export const getUserPointSummary = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.params.userId || req.id;

    // Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return formatResponse(res, 400, false, "Invalid user ID");
    }

    // Only allow users to access their own summary, unless they're admin
    if (req.id !== userId && req.user?.role !== 'admin' && req.user?.role !== 'superadmin') {
      return formatResponse(res, 403, false, "Access denied");
    }

    const summary = await LoyaltyPointCalculationService.getUserPointSummary(userId);

    formatResponse(res, 200, true, "Point summary retrieved successfully", {
      summary,
      userId
    });
  } catch (error: any) {
    console.error("Error getting user point summary:", error);
    formatResponse(res, 500, false, "Failed to retrieve point summary", error.message);
  }
};

/**
 * Award referral points (Admin only)
 */
export const awardReferralPoints = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, points, referredUserId } = req.body;

    // Validate input
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return formatResponse(res, 400, false, "Invalid user ID");
    }

    if (!mongoose.Types.ObjectId.isValid(referredUserId)) {
      return formatResponse(res, 400, false, "Invalid referred user ID");
    }

    if (!points || points <= 0) {
      return formatResponse(res, 400, false, "Points must be greater than 0");
    }

    await LoyaltyPointCalculationService.awardReferralPoints(
      userId,
      points,
      referredUserId
    );

    formatResponse(res, 200, true, "Referral points awarded successfully");
  } catch (error: any) {
    console.error("Error awarding referral points:", error);
    formatResponse(res, 500, false, "Failed to award referral points", error.message);
  }
};

/**
 * Manually adjust user points (Admin only)
 */
export const adjustUserPoints = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, pointsAdjustment, reason } = req.body;
    const adminId = req.user?._id?.toString() || req.id;

    // Validate input
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return formatResponse(res, 400, false, "Invalid user ID");
    }

    if (pointsAdjustment === undefined || pointsAdjustment === 0) {
      return formatResponse(res, 400, false, "Points adjustment cannot be zero");
    }

    if (!reason || reason.trim().length === 0) {
      return formatResponse(res, 400, false, "Reason is required for point adjustment");
    }

    await LoyaltyPointCalculationService.adjustUserPoints(
      userId,
      pointsAdjustment,
      reason.trim(),
      adminId
    );

    formatResponse(res, 200, true, "User points adjusted successfully", {
      userId,
      pointsAdjustment,
      reason: reason.trim(),
      adjustedBy: adminId
    });
  } catch (error: any) {
    console.error("Error adjusting user points:", error);
    formatResponse(res, 500, false, "Failed to adjust user points", error.message);
  }
};

/**
 * Award loyalty points manually (Admin only)
 */
export const awardLoyaltyPoints = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, points, description, metadata } = req.body;
    const adminId = req.user?._id?.toString() || req.id;

    // Validate input
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return formatResponse(res, 400, false, "Invalid user ID");
    }

    if (!points || points <= 0) {
      return formatResponse(res, 400, false, "Points must be greater than 0");
    }

    if (!description || description.trim().length === 0) {
      return formatResponse(res, 400, false, "Description is required");
    }

    await LoyaltyPointCalculationService.awardLoyaltyPoints(
      userId,
      points,
      {
        type: PointTransactionSource.MANUAL,
        id: adminId
      },
      description.trim(),
      metadata || {}
    );

    formatResponse(res, 200, true, "Loyalty points awarded successfully", {
      userId,
      points,
      description: description.trim(),
      awardedBy: adminId
    });
  } catch (error: any) {
    console.error("Error awarding loyalty points:", error);
    formatResponse(res, 500, false, "Failed to award loyalty points", error.message);
  }
};

/**
 * Redeem loyalty points (User or Admin)
 */
export const redeemLoyaltyPoints = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, points, description } = req.body;
    const requestingUserId = req.id;
    const isAdmin = req.user?.role === 'admin' || req.user?.role === 'superadmin';

    // Use requesting user's ID if not provided and not admin
    const targetUserId = userId || requestingUserId;

    // Validate input
    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return formatResponse(res, 400, false, "Invalid user ID");
    }

    // Only allow users to redeem their own points, unless they're admin
    if (targetUserId !== requestingUserId && !isAdmin) {
      return formatResponse(res, 403, false, "Access denied");
    }

    if (!points || points <= 0) {
      return formatResponse(res, 400, false, "Points must be greater than 0");
    }

    if (!description || description.trim().length === 0) {
      return formatResponse(res, 400, false, "Description is required");
    }

    const result = await LoyaltyPointCalculationService.redeemLoyaltyPoints(
      targetUserId,
      points,
      {
        type: PointTransactionSource.REDEMPTION,
        id: isAdmin ? (req.user?._id?.toString() || req.id) : undefined
      },
      description.trim()
    );

    if (!result.success) {
      return formatResponse(res, 400, false, result.message || "Failed to redeem points", {
        remainingPoints: result.remainingPoints
      });
    }

    formatResponse(res, 200, true, "Points redeemed successfully", {
      userId: targetUserId,
      pointsRedeemed: points,
      remainingPoints: result.remainingPoints,
      description: description.trim()
    });
  } catch (error: any) {
    console.error("Error redeeming loyalty points:", error);
    formatResponse(res, 500, false, "Failed to redeem loyalty points", error.message);
  }
};

/**
 * Get current user's loyalty points balance
 */
export const getUserPointsBalance = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.params.userId || req.id;

    // Validate userId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return formatResponse(res, 400, false, "Invalid user ID");
    }

    // Only allow users to access their own balance, unless they're admin
    if (req.id !== userId && req.user?.role !== 'admin' && req.user?.role !== 'superadmin') {
      return formatResponse(res, 403, false, "Access denied");
    }

    const balance = await LoyaltyPointCalculationService.getUserLoyaltyPoints(userId);

    formatResponse(res, 200, true, "Points balance retrieved successfully", {
      userId,
      balance
    });
  } catch (error: any) {
    console.error("Error getting user points balance:", error);
    formatResponse(res, 500, false, "Failed to retrieve points balance", error.message);
  }
};
