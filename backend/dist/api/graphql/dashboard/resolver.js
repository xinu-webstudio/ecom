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
const order_model_1 = require("../../models/order.model");
const user_model_1 = require("../../models/user.model");
const product_model_1 = require("../../models/product.model");
const constants_1 = __importDefault(require("../../constants"));
const expense_model_1 = require("../../models/expense.model");
const purchase_model_1 = require("../../models/purchase.model");
const date_fns_1 = require("date-fns");
const resolvers = {
    Query: {
        getOrderAnalytics() {
            return __awaiter(this, void 0, void 0, function* () {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j;
                const today = new Date();
                const lastWeekStart = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                // Get total orders count
                const totalOrders = yield order_model_1.Order.countDocuments();
                const totalSales = yield order_model_1.Order.aggregate([
                    {
                        // Only include completed/successful orders if needed
                        $match: {
                            orderStatus: constants_1.default.ORDERSTATUS.DELIVERED,
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            totalSalesRevenue: { $sum: "$totalAmount" },
                            totalOrders: { $sum: 1 },
                            averageOrderValue: { $avg: "$totalAmount" },
                        },
                    },
                    {
                        // Cleanup output format
                        $project: {
                            _id: 0,
                            totalSalesRevenue: 1,
                            totalOrders: 1,
                            averageOrderValue: { $round: ["$averageOrderValue", 2] },
                        },
                    },
                ]);
                // 2. Calculate Total Purchase Cost
                const totalPurchaseCost = yield purchase_model_1.PurchaseModel.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalCost: { $sum: { $multiply: ["$price", "$quantity"] } },
                        },
                    },
                ]);
                // 3. Calculate Total Expenses
                const totalExpenses = yield expense_model_1.Expense.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalExpense: { $sum: "$amount" },
                        },
                    },
                ]);
                const startOfCurrentWeek = (0, date_fns_1.startOfWeek)(new Date(), { weekStartsOn: 1 }); // Monday
                const endOfCurrentWeek = (0, date_fns_1.endOfWeek)(new Date(), { weekStartsOn: 1 });
                const weeklyExpenses = yield expense_model_1.Expense.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: startOfCurrentWeek, $lt: endOfCurrentWeek },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            weeklyExpense: { $sum: "$amount" },
                        },
                    },
                ]);
                const weeklyPurchaseCost = yield purchase_model_1.PurchaseModel.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: startOfCurrentWeek, $lt: endOfCurrentWeek },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            weeklyCost: { $sum: { $multiply: ["$price", "$quantity"] } },
                        },
                    },
                ]);
                const weeklySale = yield order_model_1.Order.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: startOfCurrentWeek, $lt: endOfCurrentWeek },
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            weeklySalesRevenue: {
                                $sum: { $multiply: ["$price", "$quantity"] },
                            },
                        },
                    },
                ]);
                // Extract values (set default to 0 if undefined)
                const salesRevenue = ((_a = totalSales[0]) === null || _a === void 0 ? void 0 : _a.totalSalesRevenue) || 0;
                const purchaseCost = ((_b = totalPurchaseCost[0]) === null || _b === void 0 ? void 0 : _b.totalCost) || 0;
                const expenses = ((_c = totalExpenses[0]) === null || _c === void 0 ? void 0 : _c.totalExpense) || 0;
                const weeklySalesRevenue = ((_d = weeklySale[0]) === null || _d === void 0 ? void 0 : _d.weeklySalesRevenue) || 0;
                const weeklyCost = ((_e = weeklyPurchaseCost[0]) === null || _e === void 0 ? void 0 : _e.weeklyCost) || 0;
                const weeklyExpense = ((_f = weeklyExpenses[0]) === null || _f === void 0 ? void 0 : _f.weeklyExpense) || 0;
                // 4. Calculate Profit (All-time & Weekly)
                const profit = salesRevenue - (purchaseCost + expenses);
                const weeklyProfit = weeklySalesRevenue - (weeklyCost + weeklyExpense);
                const profitPercentage = salesRevenue > 0 ? (profit / salesRevenue) * 100 : 0;
                // Get recent transactions
                const recentTransactions = yield order_model_1.Order.find()
                    .sort({ "orderTimeline.orderCreated": -1 })
                    .limit(10)
                    .select({
                    _id: 1,
                    "orderTimeline.orderCreated": 1,
                    totalAmount: 1,
                    paymentStatus: 1,
                    "shippingAddress.fullname": 1,
                })
                    .lean();
                // Get weekly sales
                const weeklySales = yield order_model_1.Order.aggregate([
                    {
                        $match: {
                            "orderTimeline.orderCreated": { $exists: true, $ne: "" },
                            $expr: {
                                $gte: [{ $toDate: "$orderTimeline.orderCreated" }, lastWeekStart],
                            },
                            orderStatus: { $ne: "cancelled" },
                        },
                    },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: "%Y-%m-%d",
                                    date: { $toDate: "$orderTimeline.orderCreated" },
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
                const topProducts = yield order_model_1.Order.aggregate([
                    { $unwind: "$orderedProducts" },
                    {
                        $group: {
                            _id: "$orderedProducts.product",
                            totalQuantity: { $sum: "$orderedProducts.quantity" },
                            totalOrders: { $sum: 1 },
                        },
                    },
                    { $sort: { totalQuantity: -1 } },
                    { $limit: 5 },
                    {
                        $lookup: {
                            from: "products",
                            localField: "_id",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    { $unwind: "$productDetails" },
                    {
                        $project: {
                            totalQuantity: 1,
                            totalOrders: 1,
                            productName: "$productDetails.name",
                            image: "$productDetails.images",
                        },
                    },
                ]);
                const stats = yield Promise.all([
                    user_model_1.User.aggregate([
                        { $match: { role: "CUSTOMER" } }, // Filter for customers
                        { $count: "totalCustomers" },
                    ]),
                    product_model_1.Product.aggregate([{ $count: "totalProducts" }]),
                    order_model_1.Order.aggregate([
                        { $match: { orderStatus: { $ne: "cancelled" } } }, // Exclude cancelled orders
                        { $group: { _id: null, totalSales: { $sum: "$totalAmount" } } },
                    ]),
                ]);
                const dailyOrder = yield order_model_1.Order.getDailyOrders();
                const topCustomers = yield order_model_1.Order.getTopCustomers();
                const topDrivers = yield order_model_1.Order.getTopDrivers();
                const customer = yield user_model_1.User.getNewCustomersPerDay();
                return {
                    totalOrders,
                    profit: parseFloat(profitPercentage.toFixed(3)),
                    recentTransactions: recentTransactions.map((order) => {
                        var _a;
                        return ({
                            id: order._id.toString(),
                            date: order.orderTimeline.orderCreated,
                            amount: order.totalAmount,
                            paymentMethod: (_a = order.transactionDetails) === null || _a === void 0 ? void 0 : _a.paymentMethod,
                            customerName: order.shippingAddress.fullname,
                        });
                    }),
                    weeklySales: weeklySales.map((sale) => ({
                        date: sale._id,
                        totalSales: sale.totalSales,
                        orderCount: sale.orderCount,
                    })),
                    weeklyProfit,
                    topProducts,
                    topCustomers,
                    topDrivers,
                    dailyCustomer: customer,
                    dailyOrder: dailyOrder,
                    transaction: {
                        totalCustomer: ((_g = stats[0][0]) === null || _g === void 0 ? void 0 : _g.totalCustomers) || 0,
                        totalProduct: ((_h = stats[1][0]) === null || _h === void 0 ? void 0 : _h.totalProducts) || 0,
                        totalSales: ((_j = stats[2][0]) === null || _j === void 0 ? void 0 : _j.totalSales) || 0,
                    },
                };
            });
        },
        getLowStockProducts() {
            return __awaiter(this, void 0, void 0, function* () {
                try {
                    return product_model_1.Product.find({
                        $expr: {
                            $lt: [
                                "$inventoryDetails.remainingStock",
                                "$inventoryDetails.reorderPoint",
                            ],
                        },
                    });
                }
                catch (error) {
                    console.error("Error fetching low stock products:", error);
                    throw error;
                }
            });
        },
        getAllSalesStats(_1, __1, _a) {
            return __awaiter(this, arguments, void 0, function* (_, __, { models }) {
                const now = new Date();
                // Create separate date objects for each range to avoid mutation
                const weekStart = new Date(now.getTime());
                weekStart.setDate(weekStart.getDate() - 7);
                const monthStart = new Date(now.getTime());
                monthStart.setMonth(monthStart.getMonth() - 1);
                const yearStart = new Date(now.getTime());
                yearStart.setFullYear(yearStart.getFullYear() - 1);
                const pipeline = (startDate, endDate) => [
                    {
                        $match: {
                            "orderTimeline.orderCreated": {
                                $gte: startDate.toISOString(),
                                $lte: endDate.toISOString(),
                            },
                            orderStatus: "delivered",
                        },
                    },
                    {
                        $unwind: "$orderedProducts",
                    },
                    {
                        $lookup: {
                            from: "products",
                            localField: "orderedProducts.product",
                            foreignField: "_id",
                            as: "productDetails",
                        },
                    },
                    {
                        $unwind: {
                            path: "$productDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },
                    {
                        $group: {
                            _id: "$productDetails.category",
                            totalSales: {
                                $sum: {
                                    $multiply: [
                                        "$orderedProducts.quantity",
                                        { $ifNull: ["$productDetails.sellingPrice", 0] },
                                    ],
                                },
                            },
                            totalQuantity: { $sum: "$orderedProducts.quantity" },
                        },
                    },
                    {
                        $lookup: {
                            from: "categories",
                            localField: "_id",
                            foreignField: "_id",
                            as: "categoryDetails",
                        },
                    },
                    {
                        $unwind: {
                            path: "$categoryDetails",
                            preserveNullAndEmptyArrays: true,
                        },
                    },
                    {
                        $project: {
                            _id: 0,
                            categoryName: {
                                $ifNull: ["$categoryDetails.name", "Unknown Category"],
                            },
                            totalSales: 1,
                            totalQuantity: 1,
                        },
                    },
                    {
                        $sort: {
                            categoryName: 1,
                        },
                    },
                ];
                try {
                    const [weeklySales, monthlySales, yearlySales] = yield Promise.all([
                        order_model_1.Order.aggregate(pipeline(weekStart, now)),
                        order_model_1.Order.aggregate(pipeline(monthStart, now)),
                        order_model_1.Order.aggregate(pipeline(yearStart, now)),
                    ]);
                    return {
                        weeklySales,
                        monthlySales,
                        yearlySales,
                    };
                }
                catch (error) {
                    console.error("Detailed error:", error);
                    throw new Error(`Error fetching sales stats: ${error.message}`);
                }
            });
        },
        getSalesByDateRange(_1, _a, _b) {
            return __awaiter(this, arguments, void 0, function* (_, { dateRange }, { models }) {
                const { startDate, endDate } = dateRange;
                try {
                    const pipeline = [
                        {
                            $match: {
                                createdAt: {
                                    $gte: new Date(startDate),
                                    $lte: new Date(endDate),
                                },
                                orderStatus: constants_1.default.ORDERSTATUS.DELIVERED,
                            },
                        },
                        {
                            $unwind: "$orderedProducts",
                        },
                        {
                            $lookup: {
                                from: constants_1.default.DB.PRODUCT,
                                localField: "orderedProducts.product",
                                foreignField: "_id",
                                as: "productDetails",
                            },
                        },
                        {
                            $unwind: "$productDetails",
                        },
                        {
                            $group: {
                                _id: "$productDetails.category",
                                totalSales: {
                                    $sum: {
                                        $multiply: [
                                            "$orderedProducts.quantity",
                                            "$productDetails.price",
                                        ],
                                    },
                                },
                                totalQuantity: { $sum: "$orderedProducts.quantity" },
                            },
                        },
                        {
                            $lookup: {
                                from: "categories",
                                localField: "_id",
                                foreignField: "_id",
                                as: "categoryDetails",
                            },
                        },
                        {
                            $unwind: "$category",
                        },
                        {
                            $project: {
                                _id: 0,
                                categoryName: "$category.name",
                                totalSales: 1,
                                totalQuantity: 1,
                            },
                        },
                    ];
                    return yield order_model_1.Order.aggregate(pipeline);
                }
                catch (error) {
                    throw new Error(`Error fetching sales by date range: ${error.message}`);
                }
            });
        },
    },
};
exports.default = resolvers;
