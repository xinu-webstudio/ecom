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
exports.LoyaltyPointUsageService = void 0;
const user_model_1 = require("../models/user.model");
const pointUsageConfig_model_1 = require("../models/pointUsageConfig.model");
const reward_model_1 = require("../models/reward.model");
const loyaltyPointCalculation_service_1 = require("./loyaltyPointCalculation.service");
const pointTransaction_model_1 = require("../models/pointTransaction.model");
class LoyaltyPointUsageService {
    /**
     * Validate if points can be used for the given order
     */
    static validatePointUsage(request) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Get active configuration
                const config = yield pointUsageConfig_model_1.PointUsageConfig.getActiveConfig();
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
                const user = yield user_model_1.User.findById(request.userId).select('loyaltyPoints');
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
                const maxPointsByPercentage = yield this.calculateMaxPointsByPercentage(request.orderAmount, config.maximumUsagePercentage);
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
            }
            catch (error) {
                console.error('💥 Error validating point usage:', error);
                return {
                    valid: false,
                    message: "Error validating point usage"
                };
            }
        });
    }
    /**
     * Calculate maximum points that can be used based on order percentage
     */
    static calculateMaxPointsByPercentage(orderAmount, maxPercentage) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const activeReward = yield reward_model_1.purchaseReward.findOne({ isActive: true });
                if (!activeReward) {
                    return 0;
                }
                // Calculate maximum discount amount (percentage of order)
                const maxDiscountAmount = (orderAmount * maxPercentage) / 100;
                // Convert discount amount to points
                const maxPoints = Math.floor((maxDiscountAmount / activeReward.equivalence.cash) * activeReward.equivalence.point);
                return maxPoints;
            }
            catch (error) {
                console.error('Error calculating max points by percentage:', error);
                return 0;
            }
        });
    }
    /**
     * Process point usage for an order
     */
    static processPointUsage(request) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Validate point usage
                const validation = yield this.validatePointUsage(request);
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
                const config = validation.config;
                const currentPoints = validation.currentUserPoints;
                // Calculate discount amount from points
                const discountAmount = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.calculatePointsCashValue(request.pointsToUse);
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
            }
            catch (error) {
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
        });
    }
    /**
     * Apply point usage to user account (deduct points and create transaction)
     */
    static applyPointUsage(userId, pointsUsed, orderId, discountAmount) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (pointsUsed <= 0) {
                    return { success: true };
                }
                // Use the existing redemption service to handle point deduction and transaction creation
                const result = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.redeemLoyaltyPoints(userId, pointsUsed, {
                    type: pointTransaction_model_1.PointTransactionSource.ORDER,
                    id: orderId
                }, `Points used for order #${orderId} (₹${discountAmount} discount)`, {
                    orderId,
                    discountAmount,
                    usageType: 'order_payment'
                });
                return {
                    success: result.success,
                    message: result.message
                };
            }
            catch (error) {
                console.error('Error applying point usage:', error);
                return {
                    success: false,
                    message: "Error applying point usage to user account"
                };
            }
        });
    }
    /**
     * Get point usage suggestions for an order
     */
    static getPointUsageSuggestions(userId, orderAmount) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const validation = yield this.validatePointUsage({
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
                const maxPointsByPercentage = yield this.calculateMaxPointsByPercentage(orderAmount, config.maximumUsagePercentage);
                const maxPoints = Math.min(currentPoints, config.maximumPointsPerOrder, maxPointsByPercentage);
                const maxDiscount = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.calculatePointsCashValue(maxPoints);
                // Generate suggestions
                const suggestions = [];
                if (maxPoints >= config.pointsToSkipDeliveryFee) {
                    const deliveryFeeDiscount = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.calculatePointsCashValue(config.pointsToSkipDeliveryFee);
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
                        const discount = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.calculatePointsCashValue(suggestedPoints);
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
            }
            catch (error) {
                console.error('Error getting point usage suggestions:', error);
                return {
                    canUsePoints: false,
                    maxPoints: 0,
                    maxDiscount: 0,
                    suggestions: []
                };
            }
        });
    }
}
exports.LoyaltyPointUsageService = LoyaltyPointUsageService;
