"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Expense = exports.ExpenseCategory = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
const ExpenseCategorySchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: true,
    },
});
const ExpenseSchema = new mongoose_1.Schema({
    expenseCategory: {
        type: String,
    },
    date: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        trim: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    purchaseId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.PURCHASE,
    },
}, { timestamps: true });
exports.ExpenseCategory = (0, mongoose_1.model)("ExpenseCategory", ExpenseCategorySchema);
exports.Expense = (0, mongoose_1.model)(constants_1.default.DB.EXPENSE, ExpenseSchema);
