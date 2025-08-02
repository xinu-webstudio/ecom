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
const product_model_1 = require("../../models/product.model");
const resolvers = {
    Query: {
        getAllSalesReports: (_, args) => __awaiter(void 0, void 0, void 0, function* () {
            const { period, date } = args;
            // Convert string date to Date object if provided
            const dateObj = date ? new Date(date) : undefined;
            const categoryWise = yield order_model_1.Order.getCategoryWiseSalesReport(period, dateObj);
            const brandWise = yield order_model_1.Order.getBrandWiseSalesReport(period, dateObj);
            const productWise = yield order_model_1.Order.getProductWiseSalesReport(period, dateObj);
            return {
                categoryWise,
                brandWise,
                productWise,
                period: period || 'all-time', // Include the period in response for reference
                date: dateObj ? dateObj.toISOString().split('T')[0] : null,
            };
        }),
        // Get sales report for specific period
        getSalesReportByPeriod: (_, args) => __awaiter(void 0, void 0, void 0, function* () {
            const { period, date } = args;
            if (!period) {
                throw new Error("Period parameter is required ('daily', 'weekly', or 'monthly')");
            }
            // Convert string date to Date object if provided
            const dateObj = date ? new Date(date) : undefined;
            const categoryWise = yield order_model_1.Order.getCategoryWiseSalesReport(period, dateObj);
            const brandWise = yield order_model_1.Order.getBrandWiseSalesReport(period, dateObj);
            const productWise = yield order_model_1.Order.getProductWiseSalesReport(period, dateObj);
            return {
                categoryWise,
                brandWise,
                productWise,
                period,
                date: dateObj ? dateObj.toISOString().split('T')[0] : null,
            };
        }),
        getAllDeliveryReports: (_1, ...args_1) => __awaiter(void 0, [_1, ...args_1], void 0, function* (_, args = {}) {
            const { lateThresholdHours = 48 } = args;
            return order_model_1.Order.getDeliveryPerformanceReport(lateThresholdHours);
        }),
        getAllOrderStatusReport: () => __awaiter(void 0, void 0, void 0, function* () {
            return order_model_1.Order.getOrderStatusReport();
        }),
        getAllStockReports: () => __awaiter(void 0, void 0, void 0, function* () {
            const productWise = yield product_model_1.Product.getProductInventoryReport();
            const categoryWise = yield product_model_1.Product.getCategoryInventoryReport();
            return {
                categoryWise,
                productWise,
            };
        }),
    },
};
exports.default = resolvers;
