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
const purchase_model_1 = require("../../models/purchase.model");
const resolvers = {
    Query: {
        getPurchase: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                const purchase = yield purchase_model_1.PurchaseModel.findById(id).populate("products.product").populate('supplier').exec();
                if (!purchase) {
                    throw new Error("Purchase not found");
                }
                return purchase;
            }
            catch (error) {
                throw new Error(`Error fetching purchase: ${error.message}`);
            }
        }),
        getAllPurchases: () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const purchase = yield purchase_model_1.PurchaseModel.find().populate("products.product").populate("supplier").sort('-createdAt').exec();
                if (!purchase) {
                    throw new Error("Purchase not found");
                }
                return purchase;
            }
            catch (error) {
                throw new Error(`Error fetching purchases: ${error.message}`);
            }
        }),
    },
};
exports.default = resolvers;
