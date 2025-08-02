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
const attribute_model_1 = require("../../models/attribute.model");
const resolvers = {
    Query: {
        getBrands: () => __awaiter(void 0, void 0, void 0, function* () {
            return attribute_model_1.BrandModel.find().populate("category");
        }),
        getBrand: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            return attribute_model_1.BrandModel.findById(id).populate("category");
        }),
        getVouchers: () => __awaiter(void 0, void 0, void 0, function* () {
            return attribute_model_1.VoucherModel.find();
        }),
        getVoucher: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            return attribute_model_1.VoucherModel.findById(id);
        }),
        getDiscountBrands: () => __awaiter(void 0, void 0, void 0, function* () {
            return attribute_model_1.DiscountBrandModel.find().populate("product brand");
        }),
        getDiscountCategories: () => __awaiter(void 0, void 0, void 0, function* () {
            // First populate the category
            const discountCategories = yield attribute_model_1.DiscountCategoryModel.find().populate("category");
            // Then manually process each document to populate the subcategory data
            for (const discountCategory of discountCategories) {
                if (discountCategory.category && discountCategory.category.subCategories) {
                    discountCategory.subCategory = discountCategory.category.subCategories.find((sub) => sub._id.toString() === discountCategory.subCategory.toString());
                }
            }
            return discountCategories;
        }),
        getDiscountIndividuals: () => __awaiter(void 0, void 0, void 0, function* () {
            return attribute_model_1.DiscountIndividualModel.find().populate("product");
        }),
    },
};
exports.default = resolvers;
