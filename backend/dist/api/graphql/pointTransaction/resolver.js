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
const loyaltyPointCalculation_service_1 = require("../../services/loyaltyPointCalculation.service");
const loyaltyPointUsage_service_1 = require("../../services/loyaltyPointUsage.service");
const mongoose_1 = __importDefault(require("mongoose"));
const pointTransactionResolvers = {
    Query: {
        getUserPointHistory: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { input }) {
            try {
                const { userId } = input;
                // Validate user ID is provided
                if (!userId) {
                    throw new Error("User ID is required");
                }
                // Validate userId
                if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
                    throw new Error("Invalid user ID");
                }
                const options = {
                    limit: input.limit || 50,
                    offset: input.offset || 0
                };
                if (input.transactionType) {
                    options.transactionType = input.transactionType;
                }
                if (input.startDate) {
                    options.startDate = new Date(input.startDate);
                }
                if (input.endDate) {
                    options.endDate = new Date(input.endDate);
                }
                const history = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.getUserPointHistory(userId, options);
                return {
                    transactions: history.map((transaction) => (Object.assign(Object.assign({}, transaction), { _id: transaction._id.toString(), user: transaction.user, metadata: transaction.metadata ? JSON.stringify(transaction.metadata) : null, createdAt: transaction.createdAt.toISOString(), updatedAt: transaction.updatedAt.toISOString() }))),
                    pagination: {
                        limit: options.limit,
                        offset: options.offset,
                        total: history.length
                    }
                };
            }
            catch (error) {
                console.error("Error getting user point history:", error);
                throw new Error(error.message || "Failed to retrieve point history");
            }
        }),
        getUserPointSummary: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { userId }) {
            try {
                // Validate user ID is provided
                if (!userId) {
                    throw new Error("User ID is required");
                }
                // Validate userId
                if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
                    throw new Error("Invalid user ID");
                }
                const summary = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.getUserPointSummary(userId);
                return {
                    summary: summary.map((item) => ({
                        transactionType: item._id,
                        totalPoints: item.totalPoints,
                        count: item.count,
                        lastTransaction: item.lastTransaction.toISOString()
                    })),
                    userId: userId
                };
            }
            catch (error) {
                console.error("Error getting user point summary:", error);
                throw new Error(error.message || "Failed to retrieve point summary");
            }
        }),
        getUserPointsBalance: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { userId }) {
            try {
                // Validate user ID is provided
                if (!userId) {
                    throw new Error("User ID is required");
                }
                // Validate userId
                if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
                    throw new Error("Invalid user ID");
                }
                const balance = yield loyaltyPointCalculation_service_1.LoyaltyPointCalculationService.getUserLoyaltyPoints(userId);
                return {
                    userId: userId,
                    balance
                };
            }
            catch (error) {
                console.error("Error getting user points balance:", error);
                throw new Error(error.message || "Failed to retrieve points balance");
            }
        }),
        // Get point usage suggestions for an order
        getPointUsageSuggestions: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { input }) {
            try {
                const { orderAmount, userId } = input;
                // Validate order amount
                if (!orderAmount || orderAmount <= 0) {
                    throw new Error("Valid order amount is required");
                }
                // Validate user ID is provided
                if (!userId) {
                    throw new Error("User ID is required");
                }
                // Validate user ID format
                if (!mongoose_1.default.Types.ObjectId.isValid(userId)) {
                    throw new Error("Invalid user ID format");
                }
                // Get point usage suggestions
                const suggestions = yield loyaltyPointUsage_service_1.LoyaltyPointUsageService.getPointUsageSuggestions(userId, orderAmount);
                return suggestions;
            }
            catch (error) {
                console.error("Error getting point usage suggestions:", error);
                throw new Error(error.message || "Failed to retrieve point usage suggestions");
            }
        })
    }
};
exports.default = pointTransactionResolvers;
