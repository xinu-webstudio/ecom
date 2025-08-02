"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.categorySchema = exports.subCategorySchema = void 0;
const zod_1 = require("zod");
const mongoose_1 = __importDefault(require("mongoose"));
// Zod schema for ISubCategory
const subCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Name is required"),
    description: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().default(true),
    images: zod_1.z.array(zod_1.z.string()),
    products: zod_1.z.array(zod_1.z.instanceof(mongoose_1.default.Types.ObjectId)),
});
exports.subCategorySchema = subCategorySchema;
// Zod schema for ICategory
const categorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1, "Name is required"),
    description: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().default(true),
    images: zod_1.z.array(zod_1.z.string()),
    subCategories: zod_1.z.array(subCategorySchema),
    products: zod_1.z.array(zod_1.z.instanceof(mongoose_1.default.Types.ObjectId)),
});
exports.categorySchema = categorySchema;
