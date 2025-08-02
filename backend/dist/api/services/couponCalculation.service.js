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
exports.CouponCalculationService = void 0;
const coupons_model_1 = require("../models/coupons.model");
const order_model_1 = require("../models/order.model");
class CouponCalculationService {
    /**
     * Validate a single coupon for a user and order
     */
    static validateCoupon(couponId, userId, orderAmount) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Get coupon details
                const coupon = yield coupons_model_1.Coupon.findById(couponId);
                if (!coupon) {
                    return {
                        valid: false,
                        message: "Coupon not found",
                    };
                }
                // Check if coupon is active
                if (coupon.status !== "active") {
                    return {
                        valid: false,
                        message: "Coupon is not active",
                    };
                }
                // Check if coupon has expired
                if (new Date() > coupon.expiresOn) {
                    return {
                        valid: false,
                        message: "Coupon has expired",
                    };
                }
                // Check minimum purchase requirement
                if (orderAmount < coupon.minPurchase) {
                    return {
                        valid: false,
                        message: `Minimum purchase of ₹${coupon.minPurchase} required`,
                    };
                }
                // Check global usage limit
                const totalUsage = yield order_model_1.Order.countDocuments({
                    "billDetails.coupon": couponId,
                });
                if (totalUsage >= coupon.maxUsage) {
                    return {
                        valid: false,
                        message: "Coupon usage limit exceeded",
                    };
                }
                // Check per-user usage limit
                const userUsage = yield order_model_1.Order.countDocuments({
                    customer: userId,
                    "billDetails.coupon": couponId,
                });
                if (userUsage >= coupon.perUserLimit) {
                    return {
                        valid: false,
                        message: "You have reached the usage limit for this coupon",
                    };
                }
                return {
                    valid: true,
                    coupon,
                };
            }
            catch (error) {
                console.error("Error validating coupon:", error);
                return {
                    valid: false,
                    message: "Error validating coupon",
                };
            }
        });
    }
    /**
     * Calculate discount amount for a coupon
     */
    static calculateCouponDiscount(coupon, orderAmount) {
        let discount = 0;
        if (coupon.couponType === "percentage") {
            discount = (orderAmount * coupon.value) / 100;
        }
        else if (coupon.couponType === "amount") {
            discount = Math.min(coupon.value, orderAmount);
        }
        return Math.round(discount * 100) / 100; // Round to 2 decimal places
    }
    /**
     * Process multiple coupons for an order
     */
    static processCoupons(couponIds, userId, orderAmount) {
        return __awaiter(this, void 0, void 0, function* () {
            const invalidCoupons = [];
            let totalCouponDiscount = 0;
            let remainingAmount = orderAmount;
            for (const couponId of couponIds) {
                const validation = yield this.validateCoupon(couponId, userId, remainingAmount);
                if (!validation.valid || !validation.coupon) {
                    invalidCoupons.push({
                        couponId,
                        reason: validation.message || "Invalid coupon",
                    });
                    continue;
                }
                const calculatedDiscount = this.calculateCouponDiscount(validation.coupon, remainingAmount);
                if (calculatedDiscount > 0) {
                    totalCouponDiscount += calculatedDiscount;
                    remainingAmount = Math.max(0, remainingAmount - calculatedDiscount);
                }
            }
            return {
                totalCouponDiscount,
                invalidCoupons,
            };
        });
    }
}
exports.CouponCalculationService = CouponCalculationService;
