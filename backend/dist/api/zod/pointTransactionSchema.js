"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pointTransactionValidation = exports.redeemLoyaltyPointsSchema = exports.awardLoyaltyPointsSchema = exports.adjustUserPointsSchema = exports.awardReferralPointsSchema = exports.userIdParamSchema = exports.pointHistoryQuerySchema = void 0;
const zod_1 = require("zod");
const pointTransaction_model_1 = require("../models/pointTransaction.model");
// MongoDB ObjectId validation regex
const objectIdRegex = /^[0-9a-fA-F]{24}$/;
// Point transaction history query validation
exports.pointHistoryQuerySchema = zod_1.z.object({
    limit: zod_1.z
        .string()
        .optional()
        .transform((val) => val ? parseInt(val) : 50)
        .refine((val) => val > 0 && val <= 100, {
        message: "Limit must be between 1 and 100"
    }),
    offset: zod_1.z
        .string()
        .optional()
        .transform((val) => val ? parseInt(val) : 0)
        .refine((val) => val >= 0, {
        message: "Offset must be non-negative"
    }),
    transactionType: zod_1.z
        .enum([
        pointTransaction_model_1.PointTransactionType.EARNED,
        pointTransaction_model_1.PointTransactionType.REDEEMED,
        pointTransaction_model_1.PointTransactionType.EXPIRED,
        pointTransaction_model_1.PointTransactionType.ADJUSTED,
        pointTransaction_model_1.PointTransactionType.REFUNDED
    ])
        .optional(),
    startDate: zod_1.z
        .string()
        .optional()
        .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: "Invalid start date format"
    })
        .transform((val) => val ? new Date(val) : undefined),
    endDate: zod_1.z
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
exports.userIdParamSchema = zod_1.z.object({
    userId: zod_1.z
        .string()
        .regex(objectIdRegex, "Invalid user ID format")
});
// Award referral points validation
exports.awardReferralPointsSchema = zod_1.z.object({
    userId: zod_1.z
        .string()
        .regex(objectIdRegex, "Invalid user ID format"),
    points: zod_1.z
        .number()
        .int("Points must be an integer")
        .min(1, "Points must be at least 1")
        .max(10000, "Points cannot exceed 10,000"),
    referredUserId: zod_1.z
        .string()
        .regex(objectIdRegex, "Invalid referred user ID format")
});
// Adjust user points validation
exports.adjustUserPointsSchema = zod_1.z.object({
    userId: zod_1.z
        .string()
        .regex(objectIdRegex, "Invalid user ID format"),
    pointsAdjustment: zod_1.z
        .number()
        .int("Points adjustment must be an integer")
        .refine((val) => val !== 0, {
        message: "Points adjustment cannot be zero"
    })
        .refine((val) => Math.abs(val) <= 50000, {
        message: "Points adjustment cannot exceed ±50,000"
    }),
    reason: zod_1.z
        .string()
        .min(5, "Reason must be at least 5 characters")
        .max(500, "Reason cannot exceed 500 characters")
        .transform((val) => val.trim())
});
// Award loyalty points validation
exports.awardLoyaltyPointsSchema = zod_1.z.object({
    userId: zod_1.z
        .string()
        .regex(objectIdRegex, "Invalid user ID format"),
    points: zod_1.z
        .number()
        .int("Points must be an integer")
        .min(1, "Points must be at least 1")
        .max(50000, "Points cannot exceed 50,000"),
    description: zod_1.z
        .string()
        .min(5, "Description must be at least 5 characters")
        .max(500, "Description cannot exceed 500 characters")
        .transform((val) => val.trim()),
    metadata: zod_1.z
        .record(zod_1.z.any())
        .optional()
        .default({})
});
// Redeem loyalty points validation
exports.redeemLoyaltyPointsSchema = zod_1.z.object({
    userId: zod_1.z
        .string()
        .regex(objectIdRegex, "Invalid user ID format")
        .optional(), // Optional because users can redeem their own points
    points: zod_1.z
        .number()
        .int("Points must be an integer")
        .min(1, "Points must be at least 1")
        .max(50000, "Points cannot exceed 50,000"),
    description: zod_1.z
        .string()
        .min(5, "Description must be at least 5 characters")
        .max(500, "Description cannot exceed 500 characters")
        .transform((val) => val.trim())
});
// Combined validation schemas for different endpoints
exports.pointTransactionValidation = {
    // GET /point-transactions/history/:userId?
    getUserHistory: {
        params: exports.userIdParamSchema.partial(), // userId is optional in params
        query: exports.pointHistoryQuerySchema
    },
    // GET /point-transactions/summary/:userId?
    getUserSummary: {
        params: exports.userIdParamSchema.partial() // userId is optional in params
    },
    // GET /point-transactions/balance/:userId?
    getUserBalance: {
        params: exports.userIdParamSchema.partial() // userId is optional in params
    },
    // POST /point-transactions/award-referral (Admin only)
    awardReferralPoints: {
        body: exports.awardReferralPointsSchema
    },
    // POST /point-transactions/adjust (Admin only)
    adjustUserPoints: {
        body: exports.adjustUserPointsSchema
    },
    // POST /point-transactions/award (Admin only)
    awardLoyaltyPoints: {
        body: exports.awardLoyaltyPointsSchema
    },
    // POST /point-transactions/redeem
    redeemLoyaltyPoints: {
        body: exports.redeemLoyaltyPointsSchema
    }
};
