"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_middleware_1 = require("../middlewares/auth.middleware");
const expense_model_1 = require("../models/expense.model");
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const express_1 = require("express");
const router = (0, express_1.Router)();
const expenseRouter = (0, createModelRoute_1.default)('/expense', expense_model_1.Expense, {
    create: [auth_middleware_1.isAuthenticated],
    getById: [auth_middleware_1.isAuthenticated],
    getAll: [auth_middleware_1.isAuthenticated],
    delete: [auth_middleware_1.isAuthenticated],
});
const expenseCategoryRouter = (0, createModelRoute_1.default)('/expense/category', expense_model_1.ExpenseCategory, {
    create: [auth_middleware_1.isAuthenticated],
    getById: [auth_middleware_1.isAuthenticated],
    getAll: [auth_middleware_1.isAuthenticated],
});
router.use(expenseCategoryRouter);
router.use(expenseRouter);
exports.default = router;
