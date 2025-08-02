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
const order_model_1 = require("../../models/order.model");
const expense_model_1 = require("../../models/expense.model");
const purchase_model_1 = require("../../models/purchase.model");
const resolvers = {
    Query: {
        getProfitLoss: () => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            try {
                const grossSalesResult = yield order_model_1.Order.aggregate([
                    { $match: { cancellation: { $exists: false } } },
                    { $group: { _id: null, total: { $sum: "$totalAmount" } } },
                ]);
                const grossSales = ((_a = grossSalesResult[0]) === null || _a === void 0 ? void 0 : _a.total) || 0;
                // 2. Goods Return
                const goodsReturnResult = yield order_model_1.Order.aggregate([
                    { $match: { cancellation: { $exists: true } } },
                    { $group: { _id: null, total: { $sum: "$totalAmount" } } },
                ]);
                const goodsReturn = ((_b = goodsReturnResult[0]) === null || _b === void 0 ? void 0 : _b.total) || 0;
                // 3. Discounts
                const discountsResult = yield order_model_1.Order.aggregate([
                    { $group: { _id: null, total: { $sum: "$billDetails.discount" } } },
                ]);
                const discounts = ((_c = discountsResult[0]) === null || _c === void 0 ? void 0 : _c.total) || 0;
                // 4. Bad Debts
                const badDebtsResult = yield expense_model_1.Expense.aggregate([
                    { $match: { expenseCategory: "Bad Debts" } },
                    { $group: { _id: null, total: { $sum: "$amount" } } },
                ]);
                const badDebts = ((_d = badDebtsResult[0]) === null || _d === void 0 ? void 0 : _d.total) || 0;
                // 5. Cost of Goods Sold (COGS)
                const cogsResult = yield purchase_model_1.PurchaseModel.aggregate([
                    {
                        $project: {
                            totalCost: {
                                $cond: {
                                    if: { $gt: [{ $size: { $ifNull: ["$attributes", []] } }, 0] },
                                    then: {
                                        $sum: {
                                            $map: {
                                                input: "$attributes",
                                                as: "attr",
                                                in: { $multiply: ["$$attr.price", "$$attr.quantity"] },
                                            },
                                        },
                                    },
                                    else: { $multiply: ["$price", "$quantity"] },
                                },
                            },
                        },
                    },
                    { $group: { _id: null, total: { $sum: "$totalCost" } } },
                ]);
                const cogs = ((_e = cogsResult[0]) === null || _e === void 0 ? void 0 : _e.total) || 0;
                const categoryTotals = yield expense_model_1.Expense.aggregate([
                    {
                        $group: {
                            _id: "$expenseCategory",
                            totalAmount: { $sum: "$amount" },
                        },
                    },
                    {
                        $sort: { totalAmount: -1 },
                    },
                ]);
                // Calculate total expenses
                const totalExpenses = categoryTotals.reduce((sum, cat) => sum + cat.totalAmount, 0);
                // Format the results
                const expenseSummary = categoryTotals.map((cat) => ({
                    category: cat._id,
                    amount: cat.totalAmount,
                }));
                // 6. Income From Revenue
                const incomeFromRevenue = grossSales - goodsReturn - discounts - badDebts - cogs;
                // Return the financial metrics
                return {
                    grossSales,
                    goodsReturn,
                    discounts,
                    badDebts,
                    cogs,
                    incomeFromRevenue,
                    expenseSummary,
                    totalExpenses,
                };
            }
            catch (error) {
                console.error("Error fetching financial metrics:", error);
                throw new Error("Failed to fetch financial metrics");
            }
        }),
    },
};
exports.default = resolvers;
