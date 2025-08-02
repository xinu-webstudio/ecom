import { model, Schema, Types } from "mongoose";
import constants from "../constants";
import { distanceRate, flatRate, freeDelivery, minimumThreshold } from "./delivery.model";
import { DiscountRule } from "./discountRule.model";
import { DiscountCalculationService } from "../services/discountCalculation.service";
import { Order } from "./order.model";

interface DeliveryCalculationResult {
    deliveryCharge: number;
    appliedRules: string[];
}

export async function calculateDeliveryCharge(
    cart: ICart,
    distanceKm?: number
): Promise<DeliveryCalculationResult> {
    if (!cart) throw new Error("Cart not found");

    // Calculate cart total
    const cartTotal = cart.products.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const result: DeliveryCalculationResult = {
        deliveryCharge: 0,
        appliedRules: [],
    };

    // Check if user has a free delivery discount from first N orders
    if (cart.user) {
        // Get user's order count
        const userOrderCount = await Order.countDocuments({ customer: cart.user });

        // Get applicable first N orders discount rules
        const firstNOrdersRules = await DiscountRule.find({
            "validity.isActive": true,
            "validity.startDate": { $lte: new Date() },
            $or: [
                { "validity.endDate": { $exists: false } },
                { "validity.endDate": null },
                { "validity.endDate": { $gte: new Date() } }
            ],
            type: constants.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS,
            discountType: constants.DISCOUNT_TYPE.FREE_DELIVERY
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
    const freeDeliveryConfig = await freeDelivery.findOne({ isActive: true });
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
    const flatRateConfig = await flatRate.findOne({ isActive: true });
    if (flatRateConfig) {
        result.deliveryCharge = flatRateConfig.flatRate; // Use = instead of += to ensure only one charge
        result.appliedRules.push(`Flat rate delivery applied (${flatRateConfig.flatRate})`);
        return result;
    }


    // If we get here, no active delivery method was found
    throw new Error("No active delivery method found");
}

interface ICart {
    _id: Types.ObjectId,
    products: {
        quantity: number,
        product: Types.ObjectId,
        variant: string,
        price: number,
    }[],
    user: Types.ObjectId,
    deliveryCharge: number,
}

const cartSchema = new Schema({
    products: [{
        quantity: {
            type: Number,
            required: true
        },
        product: {
            type: Schema.Types.ObjectId,
            ref: constants.DB.PRODUCT,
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
        type: Schema.Types.ObjectId,
        ref: constants.DB.USER,
        required: true
    },
    deliveryCharge: {
        type: Number,
        default: 0
    }
});

// Use pre-validate instead of pre-save for new documents without _id
cartSchema.pre<ICart>("validate", async function(next) {
    try {
        // Skip if there are no products in the cart
        if (!this.products || this.products.length === 0) {
            this.deliveryCharge = 0;
            return next();
        }

        // Calculate delivery charge using the cart object directly
        const deliveryDetails = await calculateDeliveryCharge(
            this, // Pass the cart object itself
            undefined // Distance is not required for pre-save middleware
        );
        // Attach the delivery charge to the cart
        this.deliveryCharge = deliveryDetails.deliveryCharge;

        next();
    } catch (error) {
        next(error as Error);
    }
});

// Separate handler for findOneAndUpdate
cartSchema.pre<any>("findOneAndUpdate", async function(next) {
    try {
        const update = this.getUpdate();
        const products = update?.products || update?.$set?.products;

        // Skip if no products in the update or they're being removed
        if (!products || products.length === 0) {
            if (update.$set) update.$set.deliveryCharge = 0;
            else if (update) update.deliveryCharge = 0;
            return next();
        }

        // Need to get the document to calculate delivery charge
        const docToUpdate = await this.model.findOne(this.getQuery());
        if (!docToUpdate) return next();

        // Apply updates to create the state for calculation
        const updatedDoc = { ...docToUpdate.toObject(), products };

        // Calculate delivery charge
        const deliveryDetails = await calculateDeliveryCharge(
            updatedDoc,
            undefined
        );

        // Add delivery charge to the update
        if (update.$set) {
            update.$set.deliveryCharge = deliveryDetails.deliveryCharge;
        } else {
            update.deliveryCharge = deliveryDetails.deliveryCharge;
        }

        next();
    } catch (error) {
        next(error as Error);
    }
});

const cartModel = model<ICart>(constants.DB.CART, cartSchema);
export default cartModel;