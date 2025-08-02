"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reconstructNestedFields = exports.flattenNestedFields = void 0;
const multer_1 = __importDefault(require("multer"));
const upload = (0, multer_1.default)({ dest: "uploads/" });
const flattenNestedFields = (req, res, next) => {
    if (req.body.subCategories && Array.isArray(req.body.subCategories)) {
        req.body.subCategories.forEach((subCategory, index) => {
            if (subCategory.images) {
                // Flatten nested field names dynamically
                req.body[`subCategories[${index}].images`] = subCategory.images;
                delete subCategory.images; // Remove the nested images field
            }
        });
    }
    next();
};
exports.flattenNestedFields = flattenNestedFields;
const reconstructNestedFields = (req, res, next) => {
    if (req.files) {
        const files = req.files;
        // Handle subCategory images
        if (req.body.subCategories && Array.isArray(req.body.subCategories)) {
            req.body.subCategories.forEach((subCategory, index) => {
                const fieldName = `subCategories[${index}].images`;
                if (files[fieldName]) {
                    subCategory.images = files[fieldName].map((file) => file.path);
                }
            });
        }
        // Handle top-level category images
        if (files["images"]) {
            req.body.images = files["images"].map((file) => file.path);
        }
    }
    next();
};
exports.reconstructNestedFields = reconstructNestedFields;
