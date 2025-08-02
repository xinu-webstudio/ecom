"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productSchema = void 0;
const zod_1 = require("zod");
const productAttributeSchema = zod_1.z.object({
    name: zod_1.z.string(),
    value: zod_1.z.union([zod_1.z.string(), zod_1.z.number()]),
    unit: zod_1.z.string().optional(),
    color: zod_1.z.string().optional(),
    reorderPoint: zod_1.z.string().optional()
});
exports.productSchema = zod_1.z.object({
    name: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    sellingPrice: zod_1.z.string().transform((val) => {
        const num = Number(val);
        if (isNaN(num)) {
            throw new Error("Invalid number");
        }
        return num;
    }),
    discountCategory: zod_1.z.string(),
    category: zod_1.z.string().refine((val) => /^[a-f\d]{24}$/i.test(val), {
        message: "Invalid ObjectId",
    }),
    subCategory: zod_1.z
        .string()
        .refine((val) => /^[a-f\d]{24}$/i.test(val))
        .optional(),
    status: zod_1.z.string().optional(),
    supplier: zod_1.z.string().refine((val) => /^[a-f\d]{24}$/i.test(val), {
        message: "Invalid ObjectId",
    }),
    badges: zod_1.z.array(zod_1.z.string()),
    isFeatured: zod_1.z.string().transform((val) => {
        return val === "true";
    }),
    attributes: zod_1.z.array(productAttributeSchema).optional(),
    brand: zod_1.z
        .string()
        .refine((val) => /^[a-f\d]{24}$/i.test(val), {
        message: "Invalid ObjectId",
    })
        .optional(),
    metaTitle: zod_1.z.string().optional(),
    metaDescription: zod_1.z.string().optional(),
    images: zod_1.z.array(zod_1.z.string()).optional(),
    featuredImage: zod_1.z.string().optional(),
    reviews: zod_1.z
        .array(zod_1.z.string().refine((val) => /^[a-f\d]{24}$/i.test(val)))
        .optional(),
    inventoryDetails: zod_1.z.object({
        totalStock: zod_1.z
            .string()
            .transform((val) => {
            const num = Number(val);
            if (isNaN(num)) {
                throw new Error("Invalid number");
            }
            return num;
        })
            .optional(),
        usedStock: zod_1.z.string().optional(),
        remainingStock: zod_1.z.string().optional(),
        reorderPoint: zod_1.z
            .string()
            .transform((val) => {
            const num = Number(val);
            if (isNaN(num)) {
                throw new Error("Invalid number");
            }
            return num;
        })
            .optional(),
    }),
    tags: zod_1.z.array(zod_1.z.string()),
    searchKeywords: zod_1.z.array(zod_1.z.string()).optional(),
});
