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
exports.DiscountCalculationService = void 0;
const mongoose_1 = require("mongoose");
const discountRule_model_1 = require("../models/discountRule.model");
const orderDiscount_model_1 = require("../models/orderDiscount.model");
const order_model_1 = require("../models/order.model");
const user_model_1 = require("../models/user.model");
const constants_1 = __importDefault(require("../constants"));
class DiscountCalculationService {
    /**
     * Calculate applicable discounts for an order
     */
    static calculateDiscounts(userId_1, orderValue_1) {
        return __awaiter(this, arguments, void 0, function* (userId, orderValue, categories = [], products = []) {
            // Get user information
            const user = yield user_model_1.User.findById(userId);
            if (!user) {
                throw new Error("User not found");
            }
            // Get user's order count
            const userOrderCount = yield order_model_1.Order.countDocuments({ customer: userId });
            // Prepare conditions for discount evaluation
            const conditions = {
                userId: new mongoose_1.Types.ObjectId(userId),
                orderValue,
                categories: categories.map(id => new mongoose_1.Types.ObjectId(id)),
                products: products.map(id => new mongoose_1.Types.ObjectId(id)),
                userRole: user.role,
                isNewUser: userOrderCount === 0,
                userOrderCount,
            };
            // Get all applicable discount rules
            const applicableRules = yield discountRule_model_1.DiscountRule.getApplicableRules(conditions);
            // Calculate discounts for each applicable rule
            const applicableDiscounts = yield Promise.all(applicableRules.map((rule) => __awaiter(this, void 0, void 0, function* () {
                const userUsage = yield orderDiscount_model_1.OrderDiscount.getUserDiscountUsage(userId, rule._id.toString());
                // Check per-user usage limit
                if (rule.limitations.maxUsagePerUser && userUsage >= rule.limitations.maxUsagePerUser) {
                    return null;
                }
                const calculatedDiscount = this.calculateDiscountAmount(rule, orderValue);
                return {
                    rule,
                    calculatedDiscount,
                    reason: this.getDiscountReason(rule, conditions),
                };
            })));
            // Filter out null results
            const validDiscounts = applicableDiscounts.filter(discount => discount !== null);
            // Find the best discount (highest discount amount, then by priority)
            const bestDiscount = validDiscounts.length > 0 ? validDiscounts.reduce((best, current) => {
                if (!best)
                    return current;
                if (current.calculatedDiscount > best.calculatedDiscount) {
                    return current;
                }
                else if (current.calculatedDiscount === best.calculatedDiscount) {
                    return current.rule.priority > best.rule.priority ? current : best;
                }
                return best;
            }) : null;
            const totalDiscountAmount = bestDiscount ? bestDiscount.calculatedDiscount : 0;
            const finalAmount = Math.max(0, orderValue - totalDiscountAmount);
            return {
                applicableDiscounts: validDiscounts,
                bestDiscount,
                totalOriginalAmount: orderValue,
                totalDiscountAmount,
                finalAmount,
            };
        });
    }
    /**
     * Calculate the discount amount based on rule type
     */
    static calculateDiscountAmount(rule, orderValue) {
        let discount = 0;
        if (rule.discountType === constants_1.default.DISCOUNT_TYPE.PERCENTAGE) {
            discount = (orderValue * rule.discountValue) / 100;
            // Apply maximum discount cap if specified
            if (rule.limitations.maxDiscountAmount && discount > rule.limitations.maxDiscountAmount) {
                discount = rule.limitations.maxDiscountAmount;
            }
        }
        else if (rule.discountType === constants_1.default.DISCOUNT_TYPE.FIXED_AMOUNT) {
            discount = Math.min(rule.discountValue, orderValue);
        }
        return Math.round(discount * 100) / 100; // Round to 2 decimal places
    }
    /**
     * Generate a human-readable reason for the discount
     */
    static getDiscountReason(rule, conditions) {
        switch (rule.type) {
            case constants_1.default.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS:
                if (rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY) {
                    return `Free delivery for first ${rule.conditions.orderCount} orders`;
                }
                return `First ${rule.conditions.orderCount} orders discount`;
            case constants_1.default.DISCOUNT_RULE_TYPE.MINIMUM_ORDER_VALUE:
                if (rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY) {
                    return `Free delivery for orders above ₹${rule.conditions.minOrderValue}`;
                }
                return `Minimum order value discount (₹${rule.conditions.minOrderValue})`;
            case constants_1.default.DISCOUNT_RULE_TYPE.CATEGORY_BASED:
                if (rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY) {
                    return `Free delivery for category-based orders`;
                }
                return `Category-based discount`;
            case constants_1.default.DISCOUNT_RULE_TYPE.PRODUCT_BASED:
                if (rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY) {
                    return `Free delivery for product-based orders`;
                }
                return `Product-based discount`;
            case constants_1.default.DISCOUNT_RULE_TYPE.USER_BASED:
                if (rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY) {
                    return `Free delivery for user role-based orders`;
                }
                return `User role-based discount`;
            default:
                return rule.name;
        }
    }
    /**
     * Check if a discount rule provides free delivery
     */
    static isFreeDeliveryDiscount(rule) {
        return rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY;
    }
    /**
     * Apply discount to an order and create discount record
     */
    static applyDiscountToOrder(orderId, discountRule, calculatedDiscount, originalAmount) {
        return __awaiter(this, void 0, void 0, function* () {
            const finalAmount = originalAmount - calculatedDiscount;
            // Create order discount record
            yield orderDiscount_model_1.OrderDiscount.create({
                order: orderId,
                discountRule: discountRule._id,
                discountType: discountRule.discountType,
                discountValue: discountRule.discountValue,
                calculatedDiscount,
                originalAmount,
                finalAmount,
            });
            // Update discount rule usage count
            yield discountRule_model_1.DiscountRule.findByIdAndUpdate(discountRule._id, { $inc: { "limitations.currentUsage": 1 } });
        });
    }
    /**
     * Get discount summary for an order
     */
    static getOrderDiscountSummary(orderId) {
        return __awaiter(this, void 0, void 0, function* () {
            const discounts = yield orderDiscount_model_1.OrderDiscount.getDiscountsByOrder(orderId);
            const totalDiscount = discounts.reduce((sum, discount) => sum + discount.calculatedDiscount, 0);
            return {
                discounts,
                totalDiscount,
                discountCount: discounts.length,
            };
        });
    }
}
exports.DiscountCalculationService = DiscountCalculationService;
