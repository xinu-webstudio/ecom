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
const discountRule_model_1 = require("../../models/discountRule.model");
const orderDiscount_model_1 = require("../../models/orderDiscount.model");
const discountCalculation_service_1 = require("../../services/discountCalculation.service");
const apollo_server_express_1 = require("apollo-server-express");
const discountResolvers = {
    Query: {
        getDiscountRules: (_1, _a, context_1) => __awaiter(void 0, [_1, _a, context_1], void 0, function* (_, { filter = {} }, context) {
            try {
                const { page = 1, limit = 10, type, isActive, search } = filter;
                const offset = (page - 1) * limit;
                let query = {};
                if (type)
                    query.type = type;
                if (isActive !== undefined)
                    query["validity.isActive"] = isActive;
                if (search) {
                    query.$or = [
                        { name: { $regex: search, $options: "i" } },
                        { description: { $regex: search, $options: "i" } },
                    ];
                }
                const totalCount = yield discountRule_model_1.DiscountRule.countDocuments(query);
                const discountRules = yield discountRule_model_1.DiscountRule.find(query)
                    .populate("createdBy", "name email")
                    .sort({ priority: -1, createdAt: -1 })
                    .skip(offset)
                    .limit(limit);
                return {
                    discountRules,
                    totalCount,
                    currentPage: page,
                    totalPages: Math.ceil(totalCount / limit),
                    hasMore: offset + discountRules.length < totalCount,
                };
            }
            catch (error) {
                throw new Error("Failed to fetch discount rules: " + error.message);
            }
        }),
        getDiscountRule: (_1, _a, context_1) => __awaiter(void 0, [_1, _a, context_1], void 0, function* (_, { id }, context) {
            try {
                const discountRule = yield discountRule_model_1.DiscountRule.findById(id)
                    .populate("createdBy", "name email")
                    .populate("conditions.categories", "name")
                    .populate("conditions.products", "name");
                if (!discountRule) {
                    throw new apollo_server_express_1.UserInputError("Discount rule not found");
                }
                return discountRule;
            }
            catch (error) {
                throw new Error("Failed to fetch discount rule: " + error.message);
            }
        }),
        calculateDiscount: (_1, _a, context_1) => __awaiter(void 0, [_1, _a, context_1], void 0, function* (_, { input }, context) {
            if (!context.user) {
                throw new apollo_server_express_1.AuthenticationError("Authentication required");
            }
            try {
                const { userId, orderValue, categories = [], products = [] } = input;
                const result = yield discountCalculation_service_1.DiscountCalculationService.calculateDiscounts(userId, orderValue, categories, products);
                return result;
            }
            catch (error) {
                throw new Error("Failed to calculate discount: " + error.message);
            }
        }),
        getOrderDiscounts: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { orderId }) {
            try {
                const summary = yield discountCalculation_service_1.DiscountCalculationService.getOrderDiscountSummary(orderId);
                return summary;
            }
            catch (error) {
                throw new Error("Failed to fetch order discounts: " + error.message);
            }
        }),
        getDiscountStats: (_, __, context) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            try {
                const totalRules = yield discountRule_model_1.DiscountRule.countDocuments();
                const activeRules = yield discountRule_model_1.DiscountRule.countDocuments({ "validity.isActive": true });
                const totalDiscountsApplied = yield orderDiscount_model_1.OrderDiscount.countDocuments();
                const totalDiscountAmount = yield orderDiscount_model_1.OrderDiscount.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalAmount: { $sum: "$calculatedDiscount" },
                        },
                    },
                ]);
                return {
                    totalRules,
                    activeRules,
                    inactiveRules: totalRules - activeRules,
                    totalDiscountsApplied,
                    totalDiscountAmount: ((_a = totalDiscountAmount[0]) === null || _a === void 0 ? void 0 : _a.totalAmount) || 0,
                };
            }
            catch (error) {
                throw new Error("Failed to fetch discount statistics: " + error.message);
            }
        }),
    },
};
exports.default = discountResolvers;
