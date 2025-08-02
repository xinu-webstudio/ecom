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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VoucherModel = exports.DiscountIndividualModel = exports.DiscountCategoryModel = exports.DiscountBrandModel = exports.BrandModel = void 0;
// types/index.ts
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
const brandSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    isActive: { type: Boolean, default: false },
    category: [
        { type: mongoose_1.Types.ObjectId, ref: constants_1.default.DB.CATEGORY, required: true },
    ],
});
exports.BrandModel = (0, mongoose_1.model)(`${constants_1.default.DB.ATTRIBUTE}_brand`, brandSchema);
const discountBrandSchema = new mongoose_1.Schema({
    brand: {
        type: mongoose_1.Schema.ObjectId,
        ref: `${constants_1.default.DB.ATTRIBUTE}_brand`,
        required: true,
    },
    isActive: { type: Boolean, default: false },
    product: { type: mongoose_1.Types.ObjectId, ref: constants_1.default.DB.PRODUCT, required: true },
    discount: { type: Number, required: true },
    type: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
});
exports.DiscountBrandModel = (0, mongoose_1.model)(`${constants_1.default.DB.ATTRIBUTE}_discount_brand`, discountBrandSchema);
const discountCategorySchema = new mongoose_1.Schema({
    category: {
        type: mongoose_1.Types.ObjectId,
        ref: constants_1.default.DB.CATEGORY,
        required: true,
    },
    isActive: { type: Boolean, default: false },
    subCategory: {
        type: mongoose_1.Types.ObjectId,
        required: true,
        // Add refPath to dynamically reference the subcategory
        refPath: 'subCategoryModel'
    },
    subCategoryModel: {
        type: String,
        default: constants_1.default.DB.CATEGORY + '.subCategories'
    },
    discount: { type: Number, required: true },
    type: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
});
// Add a method to manually populate the subcategory
discountCategorySchema.methods.populateSubCategory = function () {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.populated('category')) {
            yield this.populate('category');
        }
        const category = this.category;
        if (category && category.subCategories) {
            // Find the matching subcategory in the category's subCategories array
            this.subCategory = category.subCategories.find((sub) => sub._id.toString() === this.subCategory.toString());
        }
        return this;
    });
};
// Add pre-find middleware to automatically populate subcategory
discountCategorySchema.pre('find', function () {
    this.populate('category');
});
discountCategorySchema.post('find', function (docs) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!Array.isArray(docs))
            return;
        for (const doc of docs) {
            if (doc.category && doc.category.subCategories) {
                doc.subCategory = doc.category.subCategories.find((sub) => sub._id.toString() === doc.subCategory.toString());
            }
        }
    });
});
exports.DiscountCategoryModel = (0, mongoose_1.model)(`${constants_1.default.DB.ATTRIBUTE}_discount_category`, discountCategorySchema);
const discountIndividualSchema = new mongoose_1.Schema({
    product: { type: mongoose_1.Types.ObjectId, ref: constants_1.default.DB.PRODUCT, required: true },
    isActive: { type: Boolean, default: true },
    discount: { type: Number, required: true },
    type: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
});
exports.DiscountIndividualModel = (0, mongoose_1.model)(`${constants_1.default.DB.ATTRIBUTE}_discount_individual`, discountIndividualSchema);
const voucherSchema = new mongoose_1.Schema({
    code: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
    discount: { type: Number, required: true },
    type: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
});
exports.VoucherModel = (0, mongoose_1.model)(`${constants_1.default.DB.ATTRIBUTE}_voucher`, voucherSchema);
