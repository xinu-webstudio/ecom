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
const getLastWeekDates = () => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7);
    // Reset time to start and end of day
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);
    return { startDate, endDate };
};
const getWeeklyCashFlow = (startDate, endDate) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    // Get total sales for the week
    const salesResult = yield order_model_1.Order.aggregate([
        {
            $match: {
                createdAt: { $gte: startDate, $lte: endDate },
            },
        },
        {
            $group: {
                _id: null,
                totalSales: { $sum: "$billDetails.totalBill" },
            },
        },
    ]);
    // Get total expenses for the week with improved date handling
    const expenseResult = yield expense_model_1.Expense.aggregate([
        {
            $addFields: {
                parsedDate: {
                    $dateFromString: {
                        dateString: "$date",
                        onError: null // Return null for invalid dates instead of throwing error
                    }
                }
            }
        },
        {
            $match: {
                parsedDate: {
                    $ne: null, // Exclude documents with invalid dates
                    $gte: startDate,
                    $lte: endDate
                }
            }
        },
        {
            $group: {
                _id: null,
                totalExpenses: { $sum: "$amount" },
            },
        },
    ]);
    const totalSales = ((_a = salesResult[0]) === null || _a === void 0 ? void 0 : _a.totalSales) || 0;
    const totalExpenses = ((_b = expenseResult[0]) === null || _b === void 0 ? void 0 : _b.totalExpenses) || 0;
    const netCashFlow = totalSales - totalExpenses;
    return {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        totalSales,
        totalExpenses,
        netCashFlow
    };
});
const resolvers = {
    Query: {
        getWeeklyCashFlow: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { startDate, endDate }) {
            let start;
            let end;
            if (startDate && endDate) {
                start = new Date(startDate);
                end = new Date(endDate);
                // Set time to start and end of day
                start.setHours(0, 0, 0, 0);
                end.setHours(23, 59, 59, 999);
            }
            else {
                // Use last week if no dates provided
                const { startDate: lastWeekStart, endDate: lastWeekEnd } = getLastWeekDates();
                start = lastWeekStart;
                end = lastWeekEnd;
            }
            return getWeeklyCashFlow(start, end);
        }),
    },
};
exports.default = resolvers;
