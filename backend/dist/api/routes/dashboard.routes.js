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
exports.getOrderAnalytics = void 0;
/*
 *total orders
 *total revenue
 * transaction (sales,customer,products)
 *daily order need to ask
 *new customer need to ask
 *sales overview
 *recent transaction (order)
 *weekly sales
 *total selling products
 *low stock products
 *new orders
 *top customer
 *drivers
 * */
const order_model_1 = require("../models/order.model");
const constants_1 = __importDefault(require("../constants"));
// Assuming you have an Order model
const getOrderAnalytics = () => __awaiter(void 0, void 0, void 0, function* () {
    const today = new Date();
    const lastWeekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    // Get total orders count
    const totalOrders = yield order_model_1.Order.countDocuments();
    // Get recent transactions (last 10 orders)
    const recentTransactions = yield order_model_1.Order.find({
        status: constants_1.default.ORDERSTATUS.DELIVERED,
    })
        .sort({ "orderTimeline.orderCreated": -1 })
        .limit(10)
        .select({
        totalAmount: 1,
        "transactionDetails.paymentMethod": 1,
    });
    // Get weekly sales data
    const weeklySales = yield order_model_1.Order.aggregate([
        {
            $match: {
                "orderTimeline.orderCreated": { $gte: lastWeekStart },
                orderStatus: { $ne: "cancelled" },
            },
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m-%d",
                        date: "$orderTimeline.orderCreated",
                    },
                },
                totalSales: { $sum: "$totalAmount" },
                orderCount: { $sum: 1 },
            },
        },
        {
            $sort: { _id: 1 },
        },
    ]);
    const topSellingProducts = yield order_model_1.Order.aggregate([
        {
            $unwind: "$orderedProducts",
        },
        {
            $group: {
                _id: "$orderedProducts.product",
                totalQuantity: { $sum: "$orderedProducts.quantity" },
                totalOrders: { $sum: 1 },
            },
        },
        {
            $sort: { totalQuantity: -1 },
        },
        {
            $limit: 5,
        },
        {
            // Lookup to get product details
            $lookup: {
                from: constants_1.default.DB.PRODUCT,
                localField: "_id",
                foreignField: "_id",
                as: "productDetails",
            },
        },
        {
            $unwind: "$productDetails",
        },
        {
            $project: {
                productName: "$productDetails.name",
                totalQuantity: 1,
                totalOrders: 1,
            },
        },
    ]);
    return {
        totalOrders,
        recentTransactions,
        weeklySales,
        topSellingProducts,
    };
});
exports.getOrderAnalytics = getOrderAnalytics;
