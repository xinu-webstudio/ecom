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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserPointsBalance = exports.redeemLoyaltyPoints = exports.awardLoyaltyPoints = exports.adjustUserPoints = exports.awardReferralPoints = exports.getUserPointSummary = exports.getUserPointHistory = void 0;
const loyaltyPointCalculation_service_1 = require("../services/loyaltyPointCalculation.service");
const pointTransaction_model_1 = require("../models/pointTransaction.model");
const formatRes_1 = require("../utilities/formatRes");
const mongoose_1 = __importDefault(require("mongoose"));
/**
 * Get user's point transaction history
 */
const getUserPointHistory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const userId = req.params.userId || req.id;
        const { limit = 50, offset = 0, transactionType, startDate, endDate } = req.query;
        // Validate userId
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid user ID");
        }
        // Only allow users to access their own history, unless they're admin
        if (req.id !== userId && ((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== 'admin' && ((_b = req.user) === null || _b === void 0 ? void 0 : _b.role) !== 'superadmin') {
            return (0, formatRes_1.formatResponse)(res, 403, false, "Access denied");
        }
        const options = {
            limit: parseInt(limit),
            offset: parseInt(offset)
        };
        if (transactionType && Object.values(pointTransaction_model_1.PointTransactionType).includes(transactionType)) {
            options.transactionType = transactionType;
        }
        if (startDate) {
            options.startDate = new Date(startDate);
        }
        if (endDate) {
            options.endDate = new Date(endDate);
        }
        const history = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.getUserPointHistory(userId, options);
        (0, formatRes_1.formatResponse)(res, 200, true, "Point history retrieved successfully", {
            transactions: history,
            pagination: {
                limit: options.limit,
                offset: options.offset,
                total: history.length
            }
        });
    }
    catch (error) {
        console.error("Error getting user point history:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to retrieve point history", error.message);
    }
});
exports.getUserPointHistory = getUserPointHistory;
/**
 * Get user's point transaction summary
 */
const getUserPointSummary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const userId = req.params.userId || req.id;
        // Validate userId
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid user ID");
        }
        // Only allow users to access their own summary, unless they're admin
        if (req.id !== userId && ((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== 'admin' && ((_b = req.user) === null || _b === void 0 ? void 0 : _b.role) !== 'superadmin') {
            return (0, formatRes_1.formatResponse)(res, 403, false, "Access denied");
        }
        const summary = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.getUserPointSummary(userId);
        (0, formatRes_1.formatResponse)(res, 200, true, "Point summary retrieved successfully", {
            summary,
            userId
        });
    }
    catch (error) {
        console.error("Error getting user point summary:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to retrieve point summary", error.message);
    }
});
exports.getUserPointSummary = getUserPointSummary;
/**
 * Award referral points (Admin only)
 */
const awardReferralPoints = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId, points, referredUserId } = req.body;
        // Validate input
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid user ID");
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(referredUserId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid referred user ID");
        }
        if (!points || points <= 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Points must be greater than 0");
        }
        yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.awardReferralPoints(userId, points, referredUserId);
        (0, formatRes_1.formatResponse)(res, 200, true, "Referral points awarded successfully");
    }
    catch (error) {
        console.error("Error awarding referral points:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to award referral points", error.message);
    }
});
exports.awardReferralPoints = awardReferralPoints;
/**
 * Manually adjust user points (Admin only)
 */
const adjustUserPoints = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { userId, pointsAdjustment, reason } = req.body;
        const adminId = ((_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id) === null || _b === void 0 ? void 0 : _b.toString()) || req.id;
        // Validate input
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid user ID");
        }
        if (pointsAdjustment === undefined || pointsAdjustment === 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Points adjustment cannot be zero");
        }
        if (!reason || reason.trim().length === 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Reason is required for point adjustment");
        }
        yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.adjustUserPoints(userId, pointsAdjustment, reason.trim(), adminId);
        (0, formatRes_1.formatResponse)(res, 200, true, "User points adjusted successfully", {
            userId,
            pointsAdjustment,
            reason: reason.trim(),
            adjustedBy: adminId
        });
    }
    catch (error) {
        console.error("Error adjusting user points:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to adjust user points", error.message);
    }
});
exports.adjustUserPoints = adjustUserPoints;
/**
 * Award loyalty points manually (Admin only)
 */
const awardLoyaltyPoints = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { userId, points, description, metadata } = req.body;
        const adminId = ((_b = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id) === null || _b === void 0 ? void 0 : _b.toString()) || req.id;
        // Validate input
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid user ID");
        }
        if (!points || points <= 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Points must be greater than 0");
        }
        if (!description || description.trim().length === 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Description is required");
        }
        yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.awardLoyaltyPoints(userId, points, {
            type: pointTransaction_model_1.PointTransactionSource.MANUAL,
            id: adminId
        }, description.trim(), metadata || {});
        (0, formatRes_1.formatResponse)(res, 200, true, "Loyalty points awarded successfully", {
            userId,
            points,
            description: description.trim(),
            awardedBy: adminId
        });
    }
    catch (error) {
        console.error("Error awarding loyalty points:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to award loyalty points", error.message);
    }
});
exports.awardLoyaltyPoints = awardLoyaltyPoints;
/**
 * Redeem loyalty points (User or Admin)
 */
const redeemLoyaltyPoints = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const { userId, points, description } = req.body;
        const requestingUserId = req.id;
        const isAdmin = ((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) === 'admin' || ((_b = req.user) === null || _b === void 0 ? void 0 : _b.role) === 'superadmin';
        // Use requesting user's ID if not provided and not admin
        const targetUserId = userId || requestingUserId;
        // Validate input
        if (!mongoose_1.default.Types.ObjectId.isValid(targetUserId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid user ID");
        }
        // Only allow users to redeem their own points, unless they're admin
        if (targetUserId !== requestingUserId && !isAdmin) {
            return (0, formatRes_1.formatResponse)(res, 403, false, "Access denied");
        }
        if (!points || points <= 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Points must be greater than 0");
        }
        if (!description || description.trim().length === 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Description is required");
        }
        const result = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.redeemLoyaltyPoints(targetUserId, points, {
            type: pointTransaction_model_1.PointTransactionSource.REDEMPTION,
            id: isAdmin ? (((_d = (_c = req.user) === null || _c === void 0 ? void 0 : _c._id) === null || _d === void 0 ? void 0 : _d.toString()) || req.id) : undefined
        }, description.trim());
        if (!result.success) {
            return (0, formatRes_1.formatResponse)(res, 400, false, result.message || "Failed to redeem points", {
                remainingPoints: result.remainingPoints
            });
        }
        (0, formatRes_1.formatResponse)(res, 200, true, "Points redeemed successfully", {
            userId: targetUserId,
            pointsRedeemed: points,
            remainingPoints: result.remainingPoints,
            description: description.trim()
        });
    }
    catch (error) {
        console.error("Error redeeming loyalty points:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to redeem loyalty points", error.message);
    }
});
exports.redeemLoyaltyPoints = redeemLoyaltyPoints;
/**
 * Get current user's loyalty points balance
 */
const getUserPointsBalance = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const userId = req.params.userId || req.id;
        // Validate userId
        if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid user ID");
        }
        // Only allow users to access their own balance, unless they're admin
        if (req.id !== userId && ((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== 'admin' && ((_b = req.user) === null || _b === void 0 ? void 0 : _b.role) !== 'superadmin') {
            return (0, formatRes_1.formatResponse)(res, 403, false, "Access denied");
        }
        const balance = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.getUserLoyaltyPoints(userId);
        (0, formatRes_1.formatResponse)(res, 200, true, "Points balance retrieved successfully", {
            userId,
            balance
        });
    }
    catch (error) {
        console.error("Error getting user points balance:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to retrieve points balance", error.message);
    }
});
exports.getUserPointsBalance = getUserPointsBalance;
