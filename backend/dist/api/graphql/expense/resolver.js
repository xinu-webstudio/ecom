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
const expense_model_1 = require("../../models/expense.model");
const resolvers = {
    Query: {
        getExpense: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                const expense = yield expense_model_1.Expense.findById(id).exec();
                if (!expense) {
                    throw new Error("Expense not found");
                }
                return expense;
            }
            catch (error) {
                throw new Error(`Error fetching expense: ${error.message}`);
            }
        }),
        getAllExpenses: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { page = 1, limit = 10 }) {
            try {
                const skip = (page - 1) * limit;
                // Get total count for pagination info
                const totalItems = yield expense_model_1.Expense.countDocuments().exec();
                // Get paginated data
                const data = yield expense_model_1.Expense.find()
                    .sort('-createdAt')
                    .skip(skip)
                    .limit(limit)
                    .exec();
                const totalPages = Math.ceil(totalItems / limit);
                const paginatedResponse = {
                    data,
                    pagination: {
                        currentPage: page,
                        totalPages,
                        totalItems,
                        hasNextPage: page < totalPages,
                        hasPreviousPage: page > 1,
                        limit
                    }
                };
                return paginatedResponse;
            }
            catch (error) {
                throw new Error(`Error fetching expenses: ${error.message}`);
            }
        }),
        getAllExpensesCategory: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { page = 1, limit = 10 }) {
            try {
                const skip = (page - 1) * limit;
                // Get total count for pagination info
                const totalItems = yield expense_model_1.ExpenseCategory.countDocuments().exec();
                // Get paginated data
                const data = yield expense_model_1.ExpenseCategory.find()
                    .sort('-createdAt')
                    .skip(skip)
                    .limit(limit)
                    .exec();
                const totalPages = Math.ceil(totalItems / limit);
                const paginatedResponse = {
                    data,
                    pagination: {
                        currentPage: page,
                        totalPages,
                        totalItems,
                        hasNextPage: page < totalPages,
                        hasPreviousPage: page > 1,
                        limit
                    }
                };
                return paginatedResponse;
            }
            catch (error) {
                throw new Error(`Error fetching expense categories: ${error.message}`);
            }
        }),
        getExpenseCategory: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                const category = yield expense_model_1.ExpenseCategory.findById(id).exec();
                if (!category) {
                    throw new Error("Expense category not found");
                }
                return category;
            }
            catch (error) {
                throw new Error(`Error fetching expense category: ${error.message}`);
            }
        })
    },
};
exports.default = resolvers;
