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
const purchaseReturn_model_1 = require("../../models/purchaseReturn.model");
const purchaseReturnResolvers = {
    Query: {
        // Get a single purchase return by ID
        purchaseReturn: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                const purchaseReturn = yield purchaseReturn_model_1.PurchaseReturn.findById(id)
                    .populate('originalPurchase')
                    .populate('supplier')
                    .populate('products.product');
                return purchaseReturn;
            }
            catch (error) {
                console.error('Error fetching purchase return:', error);
                throw new Error('Failed to fetch purchase return');
            }
        }),
        // Get all purchase returns with pagination
        purchaseReturns: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { limit = 10, offset = 0 }) {
            try {
                const purchaseReturns = yield purchaseReturn_model_1.PurchaseReturn.find()
                    .populate('originalPurchase')
                    .populate('supplier')
                    .populate('products.product')
                    .sort({ createdAt: -1 })
                    .skip(offset)
                    .limit(limit);
                return purchaseReturns;
            }
            catch (error) {
                console.error('Error fetching purchase returns:', error);
                throw new Error('Failed to fetch purchase returns');
            }
        }),
        // Get purchase returns by original purchase ID
        purchaseReturnsByPurchaseId: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { purchaseId }) {
            try {
                const purchaseReturns = yield purchaseReturn_model_1.PurchaseReturn.find({ originalPurchase: purchaseId })
                    .populate('originalPurchase')
                    .populate('supplier')
                    .populate('products.product')
                    .sort({ createdAt: -1 });
                return purchaseReturns;
            }
            catch (error) {
                console.error('Error fetching purchase returns by purchase ID:', error);
                throw new Error('Failed to fetch purchase returns by purchase ID');
            }
        })
    },
};
exports.default = purchaseReturnResolvers;
