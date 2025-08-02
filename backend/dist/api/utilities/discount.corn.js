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
const node_cron_1 = __importDefault(require("node-cron"));
const attribute_model_1 = require("../models/attribute.model");
const product_model_1 = require("../models/product.model");
// Function to update discount prices
function updateDiscountPrices() {
    return __awaiter(this, void 0, void 0, function* () {
        const now = new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format
        // Check for active brand discounts
        const activeBrandDiscount = yield attribute_model_1.DiscountBrandModel.findOne({
            isActive: true,
            startDate: { $lte: now },
            endDate: { $gte: now },
        }).exec();
        if (activeBrandDiscount) {
            const products = yield product_model_1.Product.find({ brand: activeBrandDiscount.brand }).exec();
            for (const product of products) {
                product.discountPrice = product.sellingPrice * (1 - activeBrandDiscount.discount / 100);
                yield product.save();
            }
            console.log('Brand discount prices updated successfully.');
            return; // Exit after applying brand discount
        }
        // Check for active category discounts
        const activeCategoryDiscount = yield attribute_model_1.DiscountCategoryModel.findOne({
            isActive: true,
            startDate: { $lte: now },
            endDate: { $gte: now },
        }).exec();
        if (activeCategoryDiscount) {
            const products = yield product_model_1.Product.find({ category: activeCategoryDiscount.category }).exec();
            for (const product of products) {
                product.discountPrice = product.sellingPrice * (1 - activeCategoryDiscount.discount / 100);
                yield product.save();
            }
            console.log('Category discount prices updated successfully.');
            return; // Exit after applying category discount
        }
        // Check for active individual discounts
        const activeIndividualDiscount = yield attribute_model_1.DiscountIndividualModel.findOne({
            isActive: true,
            startDate: { $lte: now },
            endDate: { $gte: now },
        }).exec();
        if (activeIndividualDiscount) {
            const product = yield product_model_1.Product.findById(activeIndividualDiscount.product).exec();
            if (product) {
                product.discountPrice = product.sellingPrice * (1 - activeIndividualDiscount.discount / 100);
                yield product.save();
            }
            console.log('Individual discount price updated successfully.');
            return; // Exit after applying individual discount
        }
        console.log('No active discounts found.');
    });
}
function deactivateExpiredDiscounts() {
    return __awaiter(this, void 0, void 0, function* () {
        const now = new Date().toISOString().split('T')[0]; // Current date in YYYY-MM-DD
        // 1. Deactivate expired Brand discounts and reset prices
        const expiredBrandDiscounts = yield attribute_model_1.DiscountBrandModel.find({
            endDate: { $lt: now },
            isActive: true,
        }).exec();
        for (const discount of expiredBrandDiscounts) {
            // Reset discountPrice for products under this brand
            yield product_model_1.Product.updateMany({ brand: discount.brand }, { $unset: { discountPrice: 1 } }).exec();
            // Deactivate the discount
            discount.isActive = false;
            yield discount.save();
        }
        // 2. Deactivate expired Category discounts and reset prices
        const expiredCategoryDiscounts = yield attribute_model_1.DiscountCategoryModel.find({
            endDate: { $lt: now },
            isActive: true,
        }).exec();
        for (const discount of expiredCategoryDiscounts) {
            // Reset discountPrice for products in this category/subCategory
            yield product_model_1.Product.updateMany({
                category: discount.category,
                subCategory: discount.subCategory,
            }, { $unset: { discountPrice: 1 } }).exec();
            discount.isActive = false;
            yield discount.save();
        }
        // 3. Deactivate expired Individual discounts and reset prices
        const expiredIndividualDiscounts = yield attribute_model_1.DiscountIndividualModel.find({
            endDate: { $lt: now },
            isActive: true,
        }).exec();
        for (const discount of expiredIndividualDiscounts) {
            // Reset discountPrice for the specific product
            yield product_model_1.Product.findByIdAndUpdate(discount.product, { $unset: { discountPrice: 1 } }).exec();
            discount.isActive = false;
            yield discount.save();
        }
        console.log('Expired discounts deactivated and prices reset.');
    });
}
// Schedule the cron job to run every day at midnight
node_cron_1.default.schedule('0 0 * * *', () => __awaiter(void 0, void 0, void 0, function* () {
    console.log('Running midnight discount check...');
    try {
        yield deactivateExpiredDiscounts();
        yield updateDiscountPrices();
    }
    catch (error) {
        console.error('Error updating discount prices:', error);
    }
}));
