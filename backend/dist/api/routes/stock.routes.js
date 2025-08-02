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
const express_1 = require("express");
const product_model_1 = require("../models/product.model");
const category_model_1 = require("../models/category.model");
const router = (0, express_1.Router)();
router.get('/stock-clear', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const stock = yield product_model_1.Product.find();
        for (const item of stock) {
            if (item.inventoryDetails) {
                item.inventoryDetails.totalStock = 0;
                item.inventoryDetails.remainingStock = 0;
                item.inventoryDetails.usedStock = 0;
            }
            yield item.save();
        }
        res.status(200).send('Stock cleared');
    }
    catch (error) {
        res.send(error);
    }
}));
router.patch('/restore-id', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const originalSubCategoryId = '67bd1c3ca9ee8525921669e6';
        const categoryId = '6795ff2a1f53cdce8bdf0aca';
        const currentSubCategoryId = '684d95d178f1a39dc6be8177';
        const category = yield category_model_1.Category.findById(categoryId);
        console.log(category, 'category');
        if (category) {
            const subCategory = category === null || category === void 0 ? void 0 : category.subCategories.find((subCategory) => {
                return subCategory._id == currentSubCategoryId;
            });
            if (subCategory) {
                subCategory._id = originalSubCategoryId;
                yield category.save();
                console.log(subCategory, 'subCategory');
                res.status(200).json({
                    msg: 'Sub category id restored',
                    subCategory,
                    category,
                });
            }
        }
    }
    catch (error) {
        res.send(error);
    }
}));
exports.default = router;
