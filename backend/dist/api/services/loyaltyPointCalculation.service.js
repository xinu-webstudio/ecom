"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoyaltyPointCalculationService = void 0;
const reward_model_1 = require("../models/reward.model");
const user_model_1 = require("../models/user.model");
const pointTransaction_model_1 = require("../models/pointTransaction.model");
const mongoose_1 = require("mongoose");
class LoyaltyPointCalculationService {
    /**
     * Calculate loyalty points for a completed order
     */
    static calculateLoyaltyPoints(order, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            // Get active purchase reward rule
            const activeReward = yield reward_model_1.purchaseReward.findOne({ isActive: true });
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
            const pointsEarned = Math.floor((order.totalAmount / activeReward.earned.cash) * activeReward.earned.point);
            // Calculate cash equivalent of points earned
            const cashEquivalent = (pointsEarned / activeReward.equivalence.point) * activeReward.equivalence.cash;
            return {
                pointsEarned,
                cashEquivalent,
                rewardRule: activeReward,
                orderAmount: order.totalAmount
            };
        });
    }
    /**
     * Award loyalty points to a user with transaction tracking
     */
    static awardLoyaltyPoints(userId, pointsToAward, source, description, metadata) {
        return __awaiter(this, void 0, void 0, function* () {
            if (pointsToAward <= 0) {
                return;
            }
            // Update user's loyalty points
            const updatedUser = yield user_model_1.User.findByIdAndUpdate(userId, {
                $inc: { loyaltyPoints: pointsToAward }
            }, { new: true });
            if (!updatedUser) {
                throw new Error(`User with ID ${userId} not found`);
            }
            // Create transaction record
            yield pointTransaction_model_1.PointTransaction.create({
                user: new mongoose_1.Types.ObjectId(userId),
                transactionType: pointTransaction_model_1.PointTransactionType.EARNED,
                points: pointsToAward,
                source: {
                    type: source.type,
                    id: source.id ? new mongoose_1.Types.ObjectId(source.id.toString()) : undefined
                },
                description,
                balanceAfter: updatedUser.loyaltyPoints,
                metadata: metadata || {}
            });
        });
    }
    /**
     * Calculate and award loyalty points for an order
     */
    static processOrderLoyaltyPoints(order, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const calculation = yield this.calculateLoyaltyPoints(order, userId);
            if (calculation.pointsEarned > 0) {
                yield this.awardLoyaltyPoints(userId, calculation.pointsEarned, {
                    type: pointTransaction_model_1.PointTransactionSource.ORDER,
                    id: order._id
                }, `Points earned from order #${order._id}`, {
                    orderAmount: order.totalAmount,
                    pointsRate: calculation.rewardRule ? {
                        earnedPoint: calculation.rewardRule.earned.point,
                        earnedCash: calculation.rewardRule.earned.cash
                    } : null
                });
            }
            return calculation;
        });
    }
    /**
     * Get user's current loyalty points
     */
    static getUserLoyaltyPoints(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield user_model_1.User.findById(userId).select('loyaltyPoints');
            return (user === null || user === void 0 ? void 0 : user.loyaltyPoints) || 0;
        });
    }
    /**
     * Calculate cash value of loyalty points
     */
    static calculatePointsCashValue(points) {
        return __awaiter(this, void 0, void 0, function* () {
            const activeReward = yield reward_model_1.purchaseReward.findOne({ isActive: true });
            if (!activeReward || points <= 0) {
                return 0;
            }
            return (points / activeReward.equivalence.point) * activeReward.equivalence.cash;
        });
    }
    /**
     * Validate if user has enough points for redemption
     */
    static validatePointsForRedemption(userId, pointsToRedeem) {
        return __awaiter(this, void 0, void 0, function* () {
            // Check if user exists first
            const user = yield user_model_1.User.findById(userId);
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
        });
    }
    /**
     * Redeem loyalty points (deduct from user account) with transaction tracking
     */
    static redeemLoyaltyPoints(userId, pointsToRedeem, source, description, metadata) {
        return __awaiter(this, void 0, void 0, function* () {
            const validation = yield this.validatePointsForRedemption(userId, pointsToRedeem);
            if (!validation.valid) {
                return {
                    success: false,
                    remainingPoints: validation.currentPoints,
                    message: validation.message
                };
            }
            const updatedUser = yield user_model_1.User.findByIdAndUpdate(userId, {
                $inc: { loyaltyPoints: -pointsToRedeem }
            }, { new: true });
            if (!updatedUser) {
                throw new Error(`User with ID ${userId} not found`);
            }
            // Create transaction record for redemption
            yield pointTransaction_model_1.PointTransaction.create({
                user: new mongoose_1.Types.ObjectId(userId),
                transactionType: pointTransaction_model_1.PointTransactionType.REDEEMED,
                points: -pointsToRedeem, // Negative for redemption
                source: {
                    type: source.type,
                    id: source.id ? new mongoose_1.Types.ObjectId(source.id.toString()) : undefined
                },
                description,
                balanceAfter: updatedUser.loyaltyPoints,
                metadata: metadata || {}
            });
            return {
                success: true,
                remainingPoints: updatedUser.loyaltyPoints || 0
            };
        });
    }
    /**
     * Get user's point transaction history
     */
    static getUserPointHistory(userId_1) {
        return __awaiter(this, arguments, void 0, function* (userId, options = {}) {
            return pointTransaction_model_1.PointTransaction.getUserTransactionHistory(userId, options);
        });
    }
    /**
     * Get user's point transaction summary
     */
    static getUserPointSummary(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            return pointTransaction_model_1.PointTransaction.getUserTransactionSummary(userId);
        });
    }
    /**
     * Award referral points with transaction tracking
     */
    static awardReferralPoints(userId, points, referredUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (points <= 0) {
                return;
            }
            yield this.awardLoyaltyPoints(userId, points, {
                type: pointTransaction_model_1.PointTransactionSource.REFERRAL,
                id: referredUserId
            }, `Referral bonus for referring user ${referredUserId}`, {
                referredUser: referredUserId,
                referralType: 'user_referral'
            });
        });
    }
    /**
     * Manually adjust user points (admin function)
     */
    static adjustUserPoints(userId, pointsAdjustment, reason, adminId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (pointsAdjustment === 0) {
                return;
            }
            const transactionType = pointsAdjustment > 0
                ? pointTransaction_model_1.PointTransactionType.EARNED
                : pointTransaction_model_1.PointTransactionType.ADJUSTED;
            const updatedUser = yield user_model_1.User.findByIdAndUpdate(userId, {
                $inc: { loyaltyPoints: pointsAdjustment }
            }, { new: true });
            if (!updatedUser) {
                throw new Error(`User with ID ${userId} not found`);
            }
            // Create transaction record
            yield pointTransaction_model_1.PointTransaction.create({
                user: new mongoose_1.Types.ObjectId(userId),
                transactionType,
                points: pointsAdjustment,
                source: {
                    type: pointTransaction_model_1.PointTransactionSource.MANUAL,
                    id: adminId ? new mongoose_1.Types.ObjectId(adminId) : undefined
                },
                description: `Manual adjustment: ${reason}`,
                balanceAfter: updatedUser.loyaltyPoints,
                metadata: {
                    adjustmentReason: reason,
                    adminId: adminId || null,
                    adjustmentType: 'manual'
                }
            });
        });
    }
}
exports.LoyaltyPointCalculationService = LoyaltyPointCalculationService;
