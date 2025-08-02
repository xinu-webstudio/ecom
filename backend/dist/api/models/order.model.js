"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.Order = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
const user_model_1 = require("./user.model");
const product_model_1 = require("./product.model");
const coupons_model_1 = require("./coupons.model");
const reward_model_1 = require("./reward.model");
const orderedProductSchema = new mongoose_1.Schema({
    quantity: {
        type: Number,
    },
    product: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.PRODUCT,
    },
    attributes: {
        type: mongoose_1.Schema.Types.Mixed,
        default: null,
    },
}, { _id: false });
const orderSchema = new mongoose_1.Schema({
    customer: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
        required: true,
    },
    shippingAddress: {
        fullname: { type: String },
        address: { type: String },
        phone: { type: String },
        landmark: { type: String },
        email: { type: String },
    },
    billingAddress: {
        fullname: { type: String },
        address: { type: String },
        landmark: { type: String },
        phone: { type: String },
        email: { type: String },
    },
    orderedProducts: [orderedProductSchema],
    orderStatus: {
        type: String,
        enum: Object.values(constants_1.default.ORDERSTATUS),
        default: constants_1.default.ORDERSTATUS.PENDING,
    },
    paymentStatus: {
        type: String,
    },
    billDetails: {
        subTotalItemPrice: {
            type: Number,
        },
        shippingCost: {
            type: Number,
        },
        discount: {
            type: Number,
        },
        coupon: [
            {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: constants_1.default.DB.COUPON,
            },
        ],
        appliedDiscounts: [
            {
                discountRule: {
                    type: mongoose_1.Schema.Types.ObjectId,
                    ref: constants_1.default.DB.DISCOUNT_RULE,
                },
                discountAmount: {
                    type: Number,
                    min: 0,
                },
                discountType: {
                    type: String,
                    enum: ["percentage", "fixed_amount"],
                },
                reason: {
                    type: String,
                },
            },
        ],
        totalDiscountAmount: {
            type: Number,
            default: 0,
            min: 0,
        },
        totalBill: {
            type: Number,
        },
        // Loyalty points usage tracking
        loyaltyPointsUsed: {
            type: Number,
            default: 0,
            min: 0,
        },
        loyaltyPointsDiscount: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    orderTimeline: {
        orderCreated: {
            type: Date,
            default: Date.now,
        },
        orderConfirmation: {
            type: String,
            default: null,
        },
        pickUp: {
            type: String,
            default: null,
        },
        canceled: {
            by: {
                type: mongoose_1.Schema.Types.ObjectId,
                ref: constants_1.default.DB.USER,
            },
            date: {
                type: String,
            },
            reason: {
                type: String,
                default: null,
            },
        },
        deliveryAssignment: {
            type: String,
            default: null,
        },
        outForDelivery: {
            type: String,
            default: null,
        },
        orderHandOver: {
            type: String,
            default: null,
        },
        deliveryCompletion: {
            type: String,
            default: null,
        },
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0,
        // validate: {
        //   validator: i,
        //   message: "Total amount must be an integer",
        // },
    },
    loyaltyPointsToUse: {
        type: Number,
        default: 0,
        min: 0,
    },
    deliveryPerson: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
    },
    deliveryStatus: {
        type: String,
        default: "unassigned",
    },
    transactionDetails: {
        image: String,
        transactionId: String,
        payment: Number,
        remainingPayment: Number,
        paymentMethod: {
            type: String,
            enum: ["online", "cash"],
        },
    },
    cancellation: {
        reason: { type: String },
        date: { type: Date },
    },
}, {
    timestamps: true,
});
orderSchema.pre("save", function (next) {
    console.log("Current timeline:", this.orderTimeline, typeof this.orderTimeline);
    next();
});
// Pre-save hook to calculate totals and discounts for new orders
orderSchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (this.isNew) {
            try {
                // Import here to avoid circular dependency
                const { DiscountCalculationService } = yield Promise.resolve().then(() => __importStar(require("../services/discountCalculation.service")));
                const { Product } = yield Promise.resolve().then(() => __importStar(require("./product.model")));
                // Calculate the correct total amount from ordered products
                let calculatedSubTotal = 0;
                for (const orderedProduct of this.orderedProducts) {
                    // Get the product details to ensure we have the correct price
                    const product = yield Product.findById(orderedProduct.product);
                    if (product) {
                        // Use discountPrice if available, otherwise use sellingPrice
                        const price = product.discountPrice || product.sellingPrice;
                        calculatedSubTotal += price * orderedProduct.quantity;
                    }
                }
                // Update the bill details with calculated values
                this.billDetails.subTotalItemPrice = calculatedSubTotal;
                this.billDetails.shippingCost = this.billDetails.shippingCost || 0;
                this.totalAmount = calculatedSubTotal + this.billDetails.shippingCost;
                // Extract categories and products from ordered products
                const productIds = this.orderedProducts.map((item) => item.product.toString());
                // Calculate applicable discounts using the calculated total
                const discountResult = yield DiscountCalculationService.calculateDiscounts(this.customer.toString(), this.totalAmount, [], // Categories would need to be extracted from products
                productIds);
                // Apply the best discount if available
                if (discountResult.bestDiscount) {
                    const bestDiscount = discountResult.bestDiscount;
                    // Add to applied discounts
                    if (!this.billDetails.appliedDiscounts) {
                        this.billDetails.appliedDiscounts = [];
                    }
                    this.billDetails.appliedDiscounts.push({
                        discountRule: bestDiscount.rule._id,
                        discountAmount: bestDiscount.calculatedDiscount,
                        discountType: bestDiscount.rule.discountType,
                        reason: bestDiscount.reason,
                    });
                    // Update total discount amount
                    this.billDetails.totalDiscountAmount = bestDiscount.calculatedDiscount;
                    // Update total bill
                    this.billDetails.totalBill = discountResult.finalAmount;
                    this.totalAmount = discountResult.finalAmount;
                    // Create order discount record
                    yield DiscountCalculationService.applyDiscountToOrder(this._id.toString(), bestDiscount.rule, bestDiscount.calculatedDiscount, discountResult.totalOriginalAmount);
                }
                else {
                    // No discount applied, set totalBill to totalAmount
                    this.billDetails.totalBill = this.totalAmount;
                    this.billDetails.totalDiscountAmount = 0;
                }
                console.log(this.loyaltyPointsToUse);
                // Process loyalty points usage if specified
                if (this.loyaltyPointsToUse &&
                    this.loyaltyPointsToUse > 0) {
                    try {
                        const { LoyaltyPointUsageService } = yield Promise.resolve().then(() => __importStar(require("../services/loyaltyPointUsage.service")));
                        const pointUsageResult = yield LoyaltyPointUsageService.processPointUsage({
                            userId: this.customer.toString(),
                            pointsToUse: this.loyaltyPointsToUse,
                            orderAmount: this.totalAmount,
                            skipDeliveryFee: this.skipDeliveryFee || false,
                        });
                        if (pointUsageResult.success) {
                            // Update bill details with loyalty points information
                            this.billDetails.loyaltyPointsUsed = pointUsageResult.pointsUsed;
                            this.billDetails.loyaltyPointsDiscount =
                                pointUsageResult.discountAmount;
                            // Update total amounts
                            const currentTotalDiscount = this.billDetails.totalDiscountAmount || 0;
                            this.billDetails.totalDiscountAmount =
                                currentTotalDiscount + pointUsageResult.discountAmount;
                            // Update final amounts
                            this.billDetails.totalBill = pointUsageResult.finalOrderAmount;
                            this.totalAmount = pointUsageResult.finalOrderAmount;
                            // Apply points deduction to user account
                            yield LoyaltyPointUsageService.applyPointUsage(this.customer.toString(), pointUsageResult.pointsUsed, this._id.toString(), pointUsageResult.discountAmount);
                        }
                        else {
                            console.error("Loyalty points usage failed:", pointUsageResult.message);
                            // Don't fail order creation, just log the error
                        }
                    }
                    catch (error) {
                        console.error("Error processing loyalty points usage:", error);
                        // Don't fail the order creation if point processing fails
                    }
                }
            }
            catch (error) {
                console.error("Error calculating discounts for order:", error);
                // Don't fail the order creation if discount calculation fails
            }
        }
        next();
    });
});
orderSchema.static("getDailyOrders", function (daysBack = 7) {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysBack);
    startDate.setHours(0, 0, 0, 0);
    return this.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                },
            },
        },
        {
            $group: {
                _id: {
                    date: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$createdAt",
                            timezone: "Asia/Kathmandu",
                        },
                    },
                    dayOfWeek: { $dayOfWeek: "$createdAt" },
                },
                totalOrders: { $sum: 1 },
                totalAmount: { $sum: "$totalAmount" },
            },
        },
        {
            $project: {
                _id: 0,
                date: "$_id.date",
                dayOfWeek: {
                    $switch: {
                        branches: [
                            { case: { $eq: ["$_id.dayOfWeek", 1] }, then: "Sunday" },
                            { case: { $eq: ["$_id.dayOfWeek", 2] }, then: "Monday" },
                            { case: { $eq: ["$_id.dayOfWeek", 3] }, then: "Tuesday" },
                            { case: { $eq: ["$_id.dayOfWeek", 4] }, then: "Wednesday" },
                            { case: { $eq: ["$_id.dayOfWeek", 5] }, then: "Thursday" },
                            { case: { $eq: ["$_id.dayOfWeek", 6] }, then: "Friday" },
                            { case: { $eq: ["$_id.dayOfWeek", 7] }, then: "Saturday" },
                        ],
                        default: "Unknown",
                    },
                },
                totalOrders: 1,
                totalAmount: 1,
            },
        },
        {
            $sort: { date: 1 },
        },
    ]);
});
orderSchema.static("getTopCustomers", function (daysBack = 7, limit = 10) {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysBack);
    startDate.setHours(0, 0, 0, 0);
    return this.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                },
                customer: { $exists: true, $ne: null },
                totalAmount: { $exists: true, $ne: null },
            },
        },
        {
            $group: {
                _id: {
                    customer: "$customer",
                    dayOfWeek: { $dayOfWeek: "$createdAt" },
                },
                dailyAmount: { $sum: "$totalAmount" },
                dailyOrders: { $sum: 1 },
            },
        },
        {
            $group: {
                _id: "$_id.customer",
                totalAmount: { $sum: "$dailyAmount" },
                totalOrders: { $sum: "$dailyOrders" },
                dailyStats: {
                    $push: {
                        dayOfWeek: "$_id.dayOfWeek",
                        amount: "$dailyAmount",
                        orders: "$dailyOrders",
                    },
                },
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "customerDetails",
            },
        },
        {
            $unwind: {
                path: "$customerDetails",
                preserveNullAndEmptyArrays: false,
            },
        },
        {
            $project: {
                customerName: "$customerDetails.name",
                images: "$customerDetails.image",
                totalAmount: 1,
                totalOrders: 1,
                loyaltyPoints: "$customerDetails.loyaltyPoints",
            },
        },
        {
            $sort: { totalAmount: -1 },
        },
        {
            $limit: limit,
        },
    ]);
});
orderSchema.static("getTopDrivers", function (limit = 10) {
    return this.aggregate([
        {
            $match: {
                deliveryPerson: { $exists: true, $ne: null },
                orderStatus: constants_1.default.ORDERSTATUS.DELIVERED,
                totalAmount: { $exists: true, $ne: null },
            },
        },
        {
            $group: {
                _id: "$deliveryPerson",
                totalAmountDelivered: { $sum: "$totalAmount" },
                totalOrdersDelivered: { $sum: 1 },
            },
        },
        {
            $lookup: {
                from: "users", // Make sure this matches your actual collection name
                localField: "_id",
                foreignField: "_id",
                as: "driverDetails",
            },
        },
        {
            $unwind: {
                path: "$driverDetails",
                preserveNullAndEmptyArrays: false,
            },
        },
        {
            $project: {
                driverName: "$driverDetails.name",
                phone: "$driverDetails.phone",
                images: "$driverDetails.image",
                totalAmountDelivered: 1,
                totalOrdersDelivered: 1,
            },
        },
        {
            $sort: { totalAmountDelivered: -1 },
        },
        {
            $limit: limit,
        },
    ]);
});
orderSchema.static("getNewCustomersPerDay", function () {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    return this.aggregate([
        {
            $match: {
                createdAt: {
                    $gte: today,
                    $lte: tomorrow,
                },
            },
        },
        {
            $group: {
                _id: "$customer",
                firstOrderDate: { $min: "$createdAt" },
            },
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m-%d",
                        date: "$firstOrderDate",
                        timezone: "Asia/Kathmandu",
                    },
                },
                newCustomers: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]);
});
function getDateRange(period, date) {
    const endDate = date ? new Date(date) : new Date();
    endDate.setHours(23, 59, 59, 999);
    const startDate = new Date(endDate);
    switch (period) {
        case "daily":
            startDate.setHours(0, 0, 0, 0);
            break;
        case "weekly":
            // Start from 6 days ago (for a 7-day week including today)
            startDate.setDate(endDate.getDate() - 6);
            startDate.setHours(0, 0, 0, 0);
            break;
        case "monthly":
            // Go back to the first day of the current month
            startDate.setDate(1);
            startDate.setHours(0, 0, 0, 0);
            break;
        case "yearly":
            // Go back to the first day of the current year
            startDate.setMonth(0, 1);
            startDate.setHours(0, 0, 0, 0);
            break;
    }
    return { startDate, endDate };
}
// Product-wise Sales Report with period filter
orderSchema.static("getProductWiseSalesReport", function (period, date) {
    const { startDate, endDate } = period
        ? getDateRange(period, date)
        : { startDate: null, endDate: null };
    // Start with a base pipeline
    const pipeline = [];
    // Add date filter if period is specified
    if (period) {
        pipeline.push({
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                },
            },
        });
    }
    // Add the rest of the pipeline
    pipeline.push({
        $unwind: "$orderedProducts",
    }, {
        $lookup: {
            from: "products",
            localField: "orderedProducts.product",
            foreignField: "_id",
            as: "productDetails",
        },
    }, {
        $unwind: "$productDetails",
    }, {
        $lookup: {
            from: constants_1.default.DB.CATEGORY,
            localField: "productDetails.category",
            foreignField: "_id",
            as: "categoryDetails",
        },
    }, {
        $unwind: "$categoryDetails",
    }, {
        $lookup: {
            from: "attribute_brands",
            localField: "productDetails.brand",
            foreignField: "_id",
            as: "brandDetails",
        },
    }, {
        $unwind: "$brandDetails",
    }, {
        $group: {
            _id: {
                category: "$categoryDetails.name",
                brand: "$brandDetails.name",
                product: "$productDetails.name",
            },
            unitsSold: { $sum: "$orderedProducts.quantity" },
            totalRevenue: {
                $sum: {
                    $multiply: [
                        "$orderedProducts.quantity",
                        "$productDetails.sellingPrice",
                    ],
                },
            },
        },
    }, {
        $project: {
            _id: 0,
            category: "$_id.category",
            brand: "$_id.brand",
            product: "$_id.product",
            unitsSold: 1,
            totalRevenue: 1,
        },
    }, {
        $sort: { category: 1, brand: 1, product: 1 },
    });
    return this.aggregate(pipeline);
});
// Category-wise Sales Report with period filter
orderSchema.static("getCategoryWiseSalesReport", function (period, date) {
    const { startDate, endDate } = period
        ? getDateRange(period, date)
        : { startDate: null, endDate: null };
    // Start with a base pipeline
    const pipeline = [];
    // Add date filter if period is specified
    if (period) {
        pipeline.push({
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                },
            },
        });
    }
    // Add the rest of the pipeline
    pipeline.push({
        $unwind: "$orderedProducts",
    }, {
        $lookup: {
            from: "products",
            localField: "orderedProducts.product",
            foreignField: "_id",
            as: "productDetails",
        },
    }, {
        $unwind: "$productDetails",
    }, {
        $lookup: {
            from: constants_1.default.DB.CATEGORY,
            localField: "productDetails.category",
            foreignField: "_id",
            as: "categoryDetails",
        },
    }, {
        $unwind: "$categoryDetails",
    }, {
        $group: {
            _id: "$categoryDetails.name",
            totalOrders: { $sum: 1 },
            totalRevenue: {
                $sum: {
                    $multiply: [
                        "$orderedProducts.quantity",
                        "$productDetails.sellingPrice",
                    ],
                },
            },
        },
    }, {
        $group: {
            _id: null,
            totalRevenueAllCategories: { $sum: "$totalRevenue" },
            categories: { $push: "$$ROOT" },
        },
    }, {
        $unwind: "$categories",
    }, {
        $project: {
            _id: 0,
            category: "$categories._id",
            totalOrders: "$categories.totalOrders",
            totalRevenue: "$categories.totalRevenue",
            percentageShare: {
                $cond: {
                    if: { $ne: ["$totalRevenueAllCategories", 0] },
                    then: {
                        $multiply: [
                            {
                                $divide: [
                                    "$categories.totalRevenue",
                                    "$totalRevenueAllCategories",
                                ],
                            },
                            100,
                        ],
                    },
                    else: 0,
                },
            },
        },
    }, {
        $sort: { category: 1 },
    });
    return this.aggregate(pipeline);
});
// Brand-wise Sales Report with period filter
orderSchema.static("getBrandWiseSalesReport", function (period, date) {
    const { startDate, endDate } = period
        ? getDateRange(period, date)
        : { startDate: null, endDate: null };
    // Start with a base pipeline
    const pipeline = [];
    // Add date filter if period is specified
    if (period) {
        pipeline.push({
            $match: {
                createdAt: {
                    $gte: startDate,
                    $lte: endDate,
                },
            },
        });
    }
    // Add the rest of the pipeline
    pipeline.push({
        $unwind: "$orderedProducts",
    }, {
        $lookup: {
            from: "products",
            localField: "orderedProducts.product",
            foreignField: "_id",
            as: "productDetails",
        },
    }, {
        $unwind: "$productDetails",
    }, {
        $lookup: {
            from: "attribute_brands",
            localField: "productDetails.brand",
            foreignField: "_id",
            as: "brandDetails",
        },
    }, {
        $unwind: "$brandDetails",
    }, {
        $group: {
            _id: "$brandDetails.name",
            totalOrders: { $sum: 1 },
            totalRevenue: {
                $sum: {
                    $multiply: [
                        "$orderedProducts.quantity",
                        "$productDetails.sellingPrice",
                    ],
                },
            },
        },
    }, {
        $group: {
            _id: null,
            totalRevenueAllBrands: { $sum: "$totalRevenue" },
            brands: { $push: "$$ROOT" },
        },
    }, {
        $unwind: "$brands",
    }, {
        $project: {
            _id: 0,
            brand: "$brands._id",
            totalOrders: "$brands.totalOrders",
            totalRevenue: "$brands.totalRevenue",
            percentageShare: {
                $cond: {
                    if: { $ne: ["$totalRevenueAllBrands", 0] },
                    then: {
                        $multiply: [
                            {
                                $divide: ["$brands.totalRevenue", "$totalRevenueAllBrands"],
                            },
                            100,
                        ],
                    },
                    else: 0,
                },
            },
        },
    }, {
        $sort: { brand: 1 },
    });
    return this.aggregate(pipeline);
});
orderSchema.static("getDeliveryPerformanceReport", function (thresholdHours = 24, period, date) {
    const thresholdMs = thresholdHours * 60 * 60 * 1000; // Convert hours to milliseconds
    // Get date range based on period
    let startDate, endDate;
    const endDateBase = date ? new Date(date) : new Date();
    endDate = new Date(endDateBase);
    endDate.setHours(23, 59, 59, 999);
    startDate = new Date(endDate);
    if (period) {
        switch (period) {
            case "daily":
                startDate.setHours(0, 0, 0, 0);
                break;
            case "weekly":
                // Start from 6 days ago (for a 7-day week including today)
                startDate.setDate(endDate.getDate() - 6);
                startDate.setHours(0, 0, 0, 0);
                break;
            case "monthly":
                // Go back to the first day of the current month
                startDate.setDate(1);
                startDate.setHours(0, 0, 0, 0);
                break;
            case "yearly":
                // Go back to January 1st of the current year
                startDate.setMonth(0, 1);
                startDate.setHours(0, 0, 0, 0);
                break;
        }
    }
    // Create the base pipeline
    const pipeline = [
        {
            $match: {
                orderStatus: constants_1.default.ORDERSTATUS.DELIVERED,
                deliveryPerson: { $exists: true, $ne: null },
                "orderTimeline.deliveryAssignment": {
                    $exists: true,
                    $ne: [null, ""],
                    $type: "string",
                },
                "orderTimeline.deliveryCompletion": {
                    $exists: true,
                    $ne: [null, ""],
                    $type: "string",
                },
            },
        },
    ];
    // Add date filtering if period is specified
    if (period) {
        pipeline.push({
            $addFields: {
                assignmentDate: {
                    $dateFromString: {
                        dateString: "$orderTimeline.deliveryAssignment",
                        onError: null,
                    },
                },
                completionDate: {
                    $dateFromString: {
                        dateString: "$orderTimeline.deliveryCompletion",
                        onError: null,
                    },
                },
            },
        });
        pipeline.push({
            $match: {
                assignmentDate: { $ne: null, $gte: startDate, $lte: endDate },
                completionDate: { $ne: null },
            },
        });
    }
    else {
        // Original behavior without period filtering
        pipeline.push({
            $addFields: {
                assignmentDate: {
                    $dateFromString: {
                        dateString: "$orderTimeline.deliveryAssignment",
                        onError: null,
                    },
                }, // Type assertion to any
                completionDate: {
                    $dateFromString: {
                        dateString: "$orderTimeline.deliveryCompletion",
                        onError: null,
                    },
                }, // Type assertion to any
            },
        });
        pipeline.push({
            $match: {
                assignmentDate: { $ne: null },
                completionDate: { $ne: null },
            },
        });
    }
    // Rest of the pipeline remains the same
    pipeline.push({
        $addFields: {
            timeTakenMs: {
                $subtract: ["$completionDate", "$assignmentDate"],
            },
        },
    }, {
        $group: {
            _id: "$deliveryPerson",
            totalDeliveries: { $sum: 1 },
            totalTimeTakenMs: { $sum: "$timeTakenMs" },
            lateDeliveries: {
                $sum: {
                    $cond: [{ $gt: ["$timeTakenMs", thresholdMs] }, 1, 0],
                },
            },
        },
    }, {
        $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "driverDetails",
        },
    }, { $unwind: "$driverDetails" }, {
        $project: {
            _id: 0,
            deliveryPerson: "$driverDetails.name",
            image: "$driverDetails.image",
            averageTimeTakenHours: {
                $divide: [
                    { $divide: ["$totalTimeTakenMs", 1000 * 60 * 60] },
                    "$totalDeliveries",
                ],
            },
            totalDeliveries: 1,
            lateDeliveries: 1,
            onTimePercentage: {
                $multiply: [
                    {
                        $divide: [
                            { $subtract: ["$totalDeliveries", "$lateDeliveries"] },
                            "$totalDeliveries",
                        ],
                    },
                    100,
                ],
            },
        },
    }, { $sort: { totalDeliveries: -1 } });
    return this.aggregate(pipeline);
});
orderSchema.static("getOrderStatusReport", function () {
    return this.aggregate([
        {
            $group: {
                _id: "$orderStatus",
                totalOrders: { $sum: 1 },
            },
        },
        {
            $group: {
                _id: null,
                total: { $sum: "$totalOrders" },
                statuses: { $push: { status: "$_id", count: "$totalOrders" } },
            },
        },
        { $unwind: "$statuses" },
        {
            $project: {
                _id: 0,
                status: "$statuses.status",
                totalOrders: "$statuses.count",
                percentage: {
                    $cond: {
                        if: { $ne: ["$total", 0] },
                        then: {
                            $multiply: [{ $divide: ["$statuses.count", "$total"] }, 100],
                        },
                        else: 0,
                    },
                },
            },
        },
        { $sort: { status: 1 } },
    ]);
});
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.post("save", (doc, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_model_1.User.findById(doc.customer);
        if (!user) {
            return;
        }
        // Check if the order has a coupon
        if (doc.billDetails.coupon && doc.billDetails.coupon.length > 0) {
            const couponIds = Array.isArray(doc.billDetails.coupon)
                ? doc.billDetails.coupon
                : [doc.billDetails.coupon];
            // Validate all coupons
            for (const couponId of couponIds) {
                const coupon = yield coupons_model_1.Coupon.findById(couponId);
                // Initialize usedCoupons array if it doesn't exist
                if (coupon) {
                    yield user_model_1.User.updateOne({ _id: user._id }, {
                        $pull: { collectedCoupons: coupon._id },
                        $push: { usedCoupon: coupon._id },
                    });
                }
            }
        }
        yield user_model_1.User.updateOne({ _id: user._id }, { $push: { orders: doc._id } });
        yield user.save();
        next();
    }
    catch (error) {
        next(error);
    }
}));
orderSchema.pre("findOneAndUpdate", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const query = this.getQuery();
            const oldOrder = yield exports.Order.findOne(query);
            // Attach the old document to the query object for access in the post hook
            this._oldOrder = oldOrder;
            next();
        }
        catch (error) {
            next(error);
        }
    });
});
orderSchema.post("findOneAndUpdate", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!doc)
            return;
        try {
            // Retrieve the old document stored in the pre hook
            const oldOrder = this._oldOrder;
            console.log(oldOrder, "old");
            if (!oldOrder) {
                return;
            }
            const newStatus = doc.orderStatus;
            const newDeliveryStatus = doc.deliveryStatus;
            // Check if delivery status was changed to CANCELLED
            if (newDeliveryStatus === constants_1.default.DELIVERYORDERSTATUS.CANCELLED &&
                oldOrder.deliveryStatus !== newDeliveryStatus) {
                // Update user and modify the doc (not oldOrder)
                yield user_model_1.User.findByIdAndUpdate(oldOrder.deliveryPerson, {
                    $pull: { orders: doc._id },
                });
                doc.orderTimeline.deliveryAssignment = null;
                doc.orderTimeline.outForDelivery = null;
                yield doc.save(); // Save changes to the updated document
            }
            // Handle pickup date changes (for inventory reduction on pickup)
            const pickupDateChanged = yield handlePickupDateChange(doc, oldOrder);
            // Exit if the order status hasn't changed
            if (oldOrder.orderStatus === newStatus)
                return;
            // Handle status transitions based on the new status
            switch (newStatus) {
                case constants_1.default.ORDERSTATUS.ASSIGNED:
                    yield handleAssignment(doc, oldOrder, pickupDateChanged);
                    break;
                case constants_1.default.ORDERSTATUS.CONFIRMED:
                    yield handleConfirmation(doc, oldOrder);
                    break;
                case constants_1.default.ORDERSTATUS.DELIVERED:
                    yield handleDelivery(doc, oldOrder);
                    break;
            }
        }
        catch (error) {
            console.error(`Error processing order status update: ${error.message}`);
        }
    });
});
// Helper functions for specific transitions
function handleAssignment(order_1, _oldOrder_1) {
    return __awaiter(this, arguments, void 0, function* (order, _oldOrder, pickupDateChanged = false) {
        var _a;
        // Only reduce stock if pickup date exists AND it wasn't just changed in this update
        // (if pickup date was just changed, handlePickupDateChange already reduced the stock)
        if (((_a = order.orderTimeline) === null || _a === void 0 ? void 0 : _a.pickUp) &&
            order.orderTimeline.pickUp !== null &&
            order.orderTimeline.pickUp !== "" &&
            !pickupDateChanged) {
            console.log("🔄 Processing inventory reduction for assigned order with existing pickup date...");
            for (const item of order.orderedProducts) {
                const product = yield product_model_1.Product.findById(item.product);
                if (!product)
                    continue;
                console.log(`📦 Reducing stock for product: ${product.name}, quantity: ${item.quantity}`);
                // Handle inventory adjustment
                if (item.attributes &&
                    ((item.attributes.name && item.attributes.value) ||
                        (Array.isArray(item.attributes) && item.attributes.length > 0))) {
                    yield handleAttributeInventory(product, item.attributes, item.quantity);
                }
                else {
                    yield handleMainInventory(product, item.quantity);
                }
            }
            console.log("✅ Inventory reduction completed for assigned order");
        }
    });
}
// Add a new function to handle pickup date changes
function handlePickupDateChange(order, oldOrder) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        // Check if pickup date was added (changed from null/empty to a date)
        const oldPickupDate = (_a = oldOrder.orderTimeline) === null || _a === void 0 ? void 0 : _a.pickUp;
        const newPickupDate = (_b = order.orderTimeline) === null || _b === void 0 ? void 0 : _b.pickUp;
        const hadNoPickupDate = !oldPickupDate || oldPickupDate === null || oldPickupDate === "";
        const hasPickupDate = newPickupDate && newPickupDate !== null && newPickupDate !== "";
        if (hadNoPickupDate && hasPickupDate) {
            console.log("🔄 Processing inventory reduction for new pickup date...");
            console.log(`📅 Pickup date added: ${newPickupDate}`);
            for (const item of order.orderedProducts) {
                const product = yield product_model_1.Product.findById(item.product);
                if (!product)
                    continue;
                console.log(`📦 Reducing stock for product: ${product.name}, quantity: ${item.quantity}`);
                // Handle inventory adjustment
                if (item.attributes &&
                    ((item.attributes.name && item.attributes.value) ||
                        (Array.isArray(item.attributes) && item.attributes.length > 0))) {
                    yield handleAttributeInventory(product, item.attributes, item.quantity);
                }
                else {
                    yield handleMainInventory(product, item.quantity);
                }
            }
            console.log("✅ Inventory reduction completed for pickup date change");
            return true; // Pickup date changed and stock was reduced
        }
        return false; // Pickup date did not change
    });
}
function handleConfirmation(order, oldOrder) {
    return __awaiter(this, void 0, void 0, function* () {
        // Only process first-time confirmation
        if (oldOrder.orderStatus === constants_1.default.ORDERSTATUS.CONFIRMED)
            return;
        if (order.deliveryStatus === constants_1.default.DELIVERYORDERSTATUS.CANCELLED)
            return;
        const user = yield user_model_1.User.findById(order.customer);
        if (!user || user.orders.length > 0)
            return;
        // Handle referral logic
        const referredUser = yield user_model_1.User.findById(user.referredBy);
        if (referredUser) {
            const referral = yield reward_model_1.pointPerReferral.findOne({ isActive: true });
            if (referral) {
                referredUser.loyaltyPoints =
                    (referredUser.loyaltyPoints || 0) + referral.point;
                yield referredUser.save();
            }
        }
    });
}
function handleDelivery(order, oldOrder) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        if (oldOrder.orderStatus === constants_1.default.ORDERSTATUS.DELIVERED)
            return;
        // Handle cash collection for delivery person
        if (order.deliveryPerson &&
            ((_a = order.transactionDetails) === null || _a === void 0 ? void 0 : _a.paymentMethod) !== "online") {
            yield user_model_1.User.findByIdAndUpdate(order.deliveryPerson, {
                $inc: { cashCollected: Math.round(order.totalAmount) },
            }, { new: true } // Return the updated document
            );
        }
        // Award loyalty points to customer for completed order
        try {
            const { LoyaltyPointCalculationService } = yield Promise.resolve().then(() => __importStar(require("../services/loyaltyPointCalculation.service")));
            const loyaltyResult = yield LoyaltyPointCalculationService.processOrderLoyaltyPoints(order, order.customer.toString());
            if (loyaltyResult.pointsEarned > 0) {
                console.log(`🎉 Awarded ${loyaltyResult.pointsEarned} loyalty points to customer ${order.customer} for order ${order._id}`);
            }
        }
        catch (error) {
            console.error("Error calculating loyalty points for delivered order:", error);
            // Don't fail the delivery process if loyalty point calculation fails
        }
    });
}
// async function handleDelivery(order: IOrder, oldOrder: IOrder) {
//   if (oldOrder.orderStatus === constants.ORDERSTATUS.DELIVERED) return;
//
//   if (
//       order.deliveryPerson &&
//       order.transactionDetails?.paymentMethod !== "online"
//   ) {
//     // Use $set with $add and $ifNull to handle null/missing fields
//     const user = await User.findById(
//         order.deliveryPerson
//     );
//     if(!user)
//       return
//     if(!user.cashCollected){
//       user.cashCollected = 0;
//     }
//     user.cashCollected += order.totalAmount;
//     console.log(user.cashCollected)
//     await user.save();
//     console.log(user.cashCollected)
//   }
// }
// Inventory helper functions
function handleAttributeInventory(product, attributes, fallbackQuantity) {
    return __awaiter(this, void 0, void 0, function* () {
        // Handle different attribute formats
        let attributeName;
        let attributeValue;
        let attributeQuantity;
        if (attributes.name &&
            attributes.value &&
            attributes.quantity !== undefined) {
            // New single object format
            attributeName = Array.isArray(attributes.name)
                ? attributes.name[0]
                : attributes.name;
            attributeValue = Array.isArray(attributes.value)
                ? attributes.value[0]
                : attributes.value;
            attributeQuantity = Array.isArray(attributes.quantity)
                ? attributes.quantity[0]
                : attributes.quantity;
        }
        else if (Array.isArray(attributes) && attributes.length > 0) {
            // Old array format - use first attribute
            const firstAttr = attributes[0];
            attributeName = Array.isArray(firstAttr.name)
                ? firstAttr.name[0]
                : firstAttr.name;
            attributeValue = Array.isArray(firstAttr.value)
                ? firstAttr.value[0]
                : firstAttr.value;
            attributeQuantity = Array.isArray(firstAttr.quantity)
                ? firstAttr.quantity[0]
                : firstAttr.quantity;
        }
        else if (Array.isArray(attributes) && attributes.length === 0) {
            // Empty array - this means the product has attributes but none were selected
            // This is likely a data issue where the frontend sent an empty array instead of proper attributes
            // Fall back to main inventory reduction
            console.log(`⚠️ Product "${product.name}" has attributes but order has empty attributes array. Falling back to main inventory.`);
            yield handleMainInventory(product, fallbackQuantity);
            return;
        }
        else {
            // Unknown format, skip inventory handling
            console.log(`❌ Unknown attribute format for product "${product.name}":`, typeof attributes, attributes);
            return;
        }
        const productAttr = product.attributes.find((attr) => attr.name.toLowerCase() === attributeName.toLowerCase() &&
            attr.value === attributeValue);
        if (productAttr) {
            // Simply reduce stock by the order quantity
            // Note: This assumes each order's stock reduction is only called once
            productAttr.usedStock += attributeQuantity;
            productAttr.remainingStock -= attributeQuantity;
        }
        else {
            console.log(`❌ No matching attribute found for product "${product.name}": ${attributeName}=${attributeValue}`);
            console.log(`   Available attributes: ${product.attributes
                .map((attr) => `${attr.name}=${attr.value}`)
                .join(", ")}`);
        }
        yield product.save();
    });
}
function handleMainInventory(product, quantity) {
    return __awaiter(this, void 0, void 0, function* () {
        // Simply reduce stock by the order quantity
        // Note: This assumes each order's stock reduction is only called once
        product.inventoryDetails.usedStock += quantity;
        product.inventoryDetails.remainingStock -= quantity;
        yield product.save();
    });
}
exports.Order = mongoose_1.default.model(constants_1.default.DB.ORDER, orderSchema);
