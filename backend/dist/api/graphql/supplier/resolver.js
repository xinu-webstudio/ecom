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
// src/graphql/resolvers/supplier.resolver.ts
const supplier_model_1 = require("../../models/supplier.model");
const supplierResolvers = {
    Query: {
        getAllSuppliers: () => __awaiter(void 0, void 0, void 0, function* () {
            return yield supplier_model_1.Supplier.find().populate("products").exec();
        }),
        getSupplier: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            const supplier = yield supplier_model_1.Supplier.findById(id).populate("products").exec();
            if (!supplier)
                throw new Error("Supplier not found");
            return Object.assign(Object.assign({}, supplier.toObject()), { createdAt: supplier.createdAt.toISOString(), updatedAt: supplier.updatedAt.toISOString() });
        }),
    },
};
exports.default = supplierResolvers;
