import { z } from "zod";
import { PointTransactionType } from "../models/pointTransaction.model";

// MongoDB ObjectId validation regex
const objectIdRegex = /^[0-9a-fA-F]{24}$/;

// Point transaction history query validation
export const pointHistoryQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val) : 50)
    .refine((val) => val > 0 && val <= 100, {
      message: "Limit must be between 1 and 100"
    }),
  offset: z
    .string()
    .optional()
    .transform((val) => val ? parseInt(val) : 0)
    .refine((val) => val >= 0, {
      message: "Offset must be non-negative"
    }),
  transactionType: z
    .enum([
      PointTransactionType.EARNED,
      PointTransactionType.REDEEMED,
      PointTransactionType.EXPIRED,
      PointTransactionType.ADJUSTED,
      PointTransactionType.REFUNDED
    ])
    .optional(),
  startDate: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Date.parse(val)), {
      message: "Invalid start date format"
    })
    .transform((val) => val ? new Date(val) : undefined),
  endDate: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Date.parse(val)), {
      message: "Invalid end date format"
    })
    .transform((val) => val ? new Date(val) : undefined)
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return data.startDate <= data.endDate;
  }
  return true;
}, {
  message: "Start date must be before or equal to end date"
});

// User ID parameter validation
export const userIdParamSchema = z.object({
  userId: z
    .string()
    .regex(objectIdRegex, "Invalid user ID format")
});

// Award referral points validation
export const awardReferralPointsSchema = z.object({
  userId: z
    .string()
    .regex(objectIdRegex, "Invalid user ID format"),
  points: z
    .number()
    .int("Points must be an integer")
    .min(1, "Points must be at least 1")
    .max(10000, "Points cannot exceed 10,000"),
  referredUserId: z
    .string()
    .regex(objectIdRegex, "Invalid referred user ID format")
});

// Adjust user points validation
export const adjustUserPointsSchema = z.object({
  userId: z
    .string()
    .regex(objectIdRegex, "Invalid user ID format"),
  pointsAdjustment: z
    .number()
    .int("Points adjustment must be an integer")
    .refine((val) => val !== 0, {
      message: "Points adjustment cannot be zero"
    })
    .refine((val) => Math.abs(val) <= 50000, {
      message: "Points adjustment cannot exceed ±50,000"
    }),
  reason: z
    .string()
    .min(5, "Reason must be at least 5 characters")
    .max(500, "Reason cannot exceed 500 characters")
    .transform((val) => val.trim())
});

// Award loyalty points validation
export const awardLoyaltyPointsSchema = z.object({
  userId: z
    .string()
    .regex(objectIdRegex, "Invalid user ID format"),
  points: z
    .number()
    .int("Points must be an integer")
    .min(1, "Points must be at least 1")
    .max(50000, "Points cannot exceed 50,000"),
  description: z
    .string()
    .min(5, "Description must be at least 5 characters")
    .max(500, "Description cannot exceed 500 characters")
    .transform((val) => val.trim()),
  metadata: z
    .record(z.any())
    .optional()
    .default({})
});

// Redeem loyalty points validation
export const redeemLoyaltyPointsSchema = z.object({
  userId: z
    .string()
    .regex(objectIdRegex, "Invalid user ID format")
    .optional(), // Optional because users can redeem their own points
  points: z
    .number()
    .int("Points must be an integer")
    .min(1, "Points must be at least 1")
    .max(50000, "Points cannot exceed 50,000"),
  description: z
    .string()
    .min(5, "Description must be at least 5 characters")
    .max(500, "Description cannot exceed 500 characters")
    .transform((val) => val.trim())
});

// Combined validation schemas for different endpoints
export const pointTransactionValidation = {
  // GET /point-transactions/history/:userId?
  getUserHistory: {
    params: userIdParamSchema.partial(), // userId is optional in params
    query: pointHistoryQuerySchema
  },

  // GET /point-transactions/summary/:userId?
  getUserSummary: {
    params: userIdParamSchema.partial() // userId is optional in params
  },

  // GET /point-transactions/balance/:userId?
  getUserBalance: {
    params: userIdParamSchema.partial() // userId is optional in params
  },

  // POST /point-transactions/award-referral (Admin only)
  awardReferralPoints: {
    body: awardReferralPointsSchema
  },

  // POST /point-transactions/adjust (Admin only)
  adjustUserPoints: {
    body: adjustUserPointsSchema
  },

  // POST /point-transactions/award (Admin only)
  awardLoyaltyPoints: {
    body: awardLoyaltyPointsSchema
  },

  // POST /point-transactions/redeem
  redeemLoyaltyPoints: {
    body: redeemLoyaltyPointsSchema
  }
};

// Export types for TypeScript
export type PointHistoryQuery = z.infer<typeof pointHistoryQuerySchema>;
export type UserIdParam = z.infer<typeof userIdParamSchema>;
export type AwardReferralPointsInput = z.infer<typeof awardReferralPointsSchema>;
export type AdjustUserPointsInput = z.infer<typeof adjustUserPointsSchema>;
export type AwardLoyaltyPointsInput = z.infer<typeof awardLoyaltyPointsSchema>;
export type RedeemLoyaltyPointsInput = z.infer<typeof redeemLoyaltyPointsSchema>;
