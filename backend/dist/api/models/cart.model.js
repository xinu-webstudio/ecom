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
exports.calculateDeliveryCharge = calculateDeliveryCharge;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
const delivery_model_1 = require("./delivery.model");
const discountRule_model_1 = require("./discountRule.model");
const order_model_1 = require("./order.model");
function calculateDeliveryCharge(cart, distanceKm) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!cart)
            throw new Error("Cart not found");
        // Calculate cart total
        const cartTotal = cart.products.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const result = {
            deliveryCharge: 0,
            appliedRules: [],
        };
        // Check if user has a free delivery discount from first N orders
        if (cart.user) {
            // Get user's order count
            const userOrderCount = yield order_model_1.Order.countDocuments({ customer: cart.user });
            // Get applicable first N orders discount rules
            const firstNOrdersRules = yield discountRule_model_1.DiscountRule.find({
                "validity.isActive": true,
                "validity.startDate": { $lte: new Date() },
                $or: [
                    { "validity.endDate": { $exists: false } },
                    { "validity.endDate": null },
                    { "validity.endDate": { $gte: new Date() } }
                ],
                type: constants_1.default.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS,
                discountType: constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY
            }).sort({ priority: -1 });
            // Check if any rule applies
            for (const rule of firstNOrdersRules) {
                if (rule.conditions.orderCount && userOrderCount < rule.conditions.orderCount) {
                    // User qualifies for free delivery
                    result.appliedRules.push(`Free delivery for first ${rule.conditions.orderCount} orders`);
                    return result; // Return with 0 delivery charge
                }
            }
        }
        // 1. Check Free Delivery Threshold (highest priority)
        const freeDeliveryConfig = yield delivery_model_1.freeDelivery.findOne({ isActive: true });
        if (freeDeliveryConfig && cartTotal > freeDeliveryConfig.above) {
            result.appliedRules.push("Free delivery for orders above threshold");
            return result;
        }
        // // 2. Check Minimum Order Threshold (second highest priority)
        // const minThresholdConfig = await minimumThreshold.findOne({ isActive: true });
        // if (minThresholdConfig && cartTotal < minThresholdConfig.below) {
        //     result.deliveryCharge = minThresholdConfig.charge;
        //     result.appliedRules.push(`Minimum order threshold charge applied (${minThresholdConfig.charge})`);
        //     return result; // Return immediately after applying minimum threshold
        // }
        // 3. Try distance rate (second lowest priority)
        // const distanceRateConfig = await distanceRate.findOne({ isActive: true });
        // if (distanceRateConfig) {
        //     if (distanceKm === undefined) {
        //         throw new Error("Distance required for distance-based delivery");
        //     }
        //     const distanceCharge = distanceKm * distanceRateConfig.perKm + distanceRateConfig.fee;
        //     result.deliveryCharge = distanceCharge; // Use = instead of += to ensure only one charge
        //     result.appliedRules.push(
        //         `Distance rate (${distanceKm}km @ ${distanceRateConfig.perKm}/km + ${distanceRateConfig.fee} fee) applied`
        //     );
        //     return result;
        // }
        const flatRateConfig = yield delivery_model_1.flatRate.findOne({ isActive: true });
        if (flatRateConfig) {
            result.deliveryCharge = flatRateConfig.flatRate; // Use = instead of += to ensure only one charge
            result.appliedRules.push(`Flat rate delivery applied (${flatRateConfig.flatRate})`);
            return result;
        }
        // If we get here, no active delivery method was found
        throw new Error("No active delivery method found");
    });
}
const cartSchema = new mongoose_1.Schema({
    products: [{
            quantity: {
                type: Number,
                required: true
            },
            product: {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: constants_1.default.DB.PRODUCT,
                required: true
            },
            variant: {
                type: String,
            },
            price: {
                type: Number,
                required: true
            }
        }],
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
        required: true
    },
    deliveryCharge: {
        type: Number,
        default: 0
    }
});
// Use pre-validate instead of pre-save for new documents without _id
cartSchema.pre("validate", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Skip if there are no products in the cart
            if (!this.products || this.products.length === 0) {
                this.deliveryCharge = 0;
                return next();
            }
            // Calculate delivery charge using the cart object directly
            const deliveryDetails = yield calculateDeliveryCharge(this, // Pass the cart object itself
            undefined // Distance is not required for pre-save middleware
            );
            // Attach the delivery charge to the cart
            this.deliveryCharge = deliveryDetails.deliveryCharge;
            next();
        }
        catch (error) {
            next(error);
        }
    });
});
// Separate handler for findOneAndUpdate
cartSchema.pre("findOneAndUpdate", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        try {
            const update = this.getUpdate();
            const products = (update === null || update === void 0 ? void 0 : update.products) || ((_a = update === null || update === void 0 ? void 0 : update.$set) === null || _a === void 0 ? void 0 : _a.products);
            // Skip if no products in the update or they're being removed
            if (!products || products.length === 0) {
                if (update.$set)
                    update.$set.deliveryCharge = 0;
                else if (update)
                    update.deliveryCharge = 0;
                return next();
            }
            // Need to get the document to calculate delivery charge
            const docToUpdate = yield this.model.findOne(this.getQuery());
            if (!docToUpdate)
                return next();
            // Apply updates to create the state for calculation
            const updatedDoc = Object.assign(Object.assign({}, docToUpdate.toObject()), { products });
            // Calculate delivery charge
            const deliveryDetails = yield calculateDeliveryCharge(updatedDoc, undefined);
            // Add delivery charge to the update
            if (update.$set) {
                update.$set.deliveryCharge = deliveryDetails.deliveryCharge;
            }
            else {
                update.deliveryCharge = deliveryDetails.deliveryCharge;
            }
            next();
        }
        catch (error) {
            next(error);
        }
    });
});
const cartModel = (0, mongoose_1.model)(constants_1.default.DB.CART, cartSchema);
exports.default = cartModel;
