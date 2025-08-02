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
exports.deleteSubCategoryForce = exports.deleteSubCategory = void 0;
const category_model_1 = require("../models/category.model");
const product_model_1 = require("../models/product.model");
const formatRes_1 = require("../utilities/formatRes");
const mongoose_1 = __importDefault(require("mongoose"));
const deleteSubCategory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { categoryId, subcategoryId } = req.params;
        // Validate ObjectIds
        if (!mongoose_1.default.isValidObjectId(categoryId) || !mongoose_1.default.isValidObjectId(subcategoryId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid category or subcategory ID");
        }
        // Find the category containing the subcategory
        const category = yield category_model_1.Category.findById(categoryId);
        if (!category) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Category not found");
        }
        // Find the subcategory within the category
        const subcategoryIndex = category.subCategories.findIndex((sub) => sub._id.toString() === subcategoryId);
        if (subcategoryIndex === -1) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Subcategory not found in this category");
        }
        // Get the subcategory before deletion for response
        const subcategoryToDelete = category.subCategories[subcategoryIndex];
        // Check if there are products associated with this subcategory
        const productsCount = yield product_model_1.Product.countDocuments({
            category: categoryId,
            "subCategory._id": subcategoryId
        });
        if (productsCount > 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, `Cannot delete subcategory. ${productsCount} product(s) are associated with this subcategory. Please reassign or delete the products first.`);
        }
        // Remove the subcategory from the array
        category.subCategories.splice(subcategoryIndex, 1);
        // Save the updated category
        yield category.save();
        return (0, formatRes_1.formatResponse)(res, 200, true, "Subcategory deleted successfully", {
            deletedSubcategory: subcategoryToDelete,
            categoryId: categoryId,
            remainingSubcategories: category.subCategories.length
        });
    }
    catch (error) {
        console.error("Error deleting subcategory:", error);
        return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to delete subcategory", error.message);
    }
});
exports.deleteSubCategory = deleteSubCategory;
const deleteSubCategoryForce = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { categoryId, subcategoryId } = req.params;
        // Validate ObjectIds
        if (!mongoose_1.default.isValidObjectId(categoryId) || !mongoose_1.default.isValidObjectId(subcategoryId)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid category or subcategory ID");
        }
        // Find the category containing the subcategory
        const category = yield category_model_1.Category.findById(categoryId);
        if (!category) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Category not found");
        }
        // Find the subcategory within the category
        const subcategoryIndex = category.subCategories.findIndex((sub) => sub._id.toString() === subcategoryId);
        if (subcategoryIndex === -1) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Subcategory not found in this category");
        }
        // Get the subcategory before deletion for response
        const subcategoryToDelete = category.subCategories[subcategoryIndex];
        // Deactivate all products associated with this subcategory
        const updateResult = yield product_model_1.Product.updateMany({
            category: categoryId,
            "subCategory._id": subcategoryId
        }, {
            $set: { isActive: false }
        });
        // Remove the subcategory from the array
        category.subCategories.splice(subcategoryIndex, 1);
        // Save the updated category
        yield category.save();
        return (0, formatRes_1.formatResponse)(res, 200, true, "Subcategory deleted successfully and associated products deactivated", {
            deletedSubcategory: subcategoryToDelete,
            categoryId: categoryId,
            deactivatedProducts: updateResult.modifiedCount,
            remainingSubcategories: category.subCategories.length
        });
    }
    catch (error) {
        console.error("Error force deleting subcategory:", error);
        return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to delete subcategory", error.message);
    }
});
exports.deleteSubCategoryForce = deleteSubCategoryForce;
