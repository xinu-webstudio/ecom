"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.Product = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
const inventory_model_1 = require("./inventory.model");
const counter_model_1 = require("./counter.model");
const category_model_1 = require("./category.model");
const productAttributeSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    value: { type: mongoose_1.Schema.Types.Mixed, required: true },
    unit: { type: String },
    totalStock: { type: Number, default: 0 },
    usedStock: { type: Number, default: 0 },
    reorderPoint: {
        type: Number,
        min: 0,
        default: 0,
        validate: {
            validator: Number.isInteger,
            message: "Reorder point must be a non-negative integer",
        },
    },
    remainingStock: { type: Number, default: 0 },
    color: { type: String },
    price: { type: Number },
});
const productSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    description: { type: String },
    sellingPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    discountPrice: {
        type: Number,
        min: 0,
    },
    status: { type: String, default: "active" },
    sku: { type: String, unique: true },
    category: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: constants_1.default.DB.CATEGORY,
        required: false,
        index: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    subCategory: {
        type: mongoose_1.default.Schema.Types.Mixed,
    },
    attributeValue: { type: Number },
    attributeUnit: { type: String },
    badges: [
        {
            type: String,
        },
    ],
    isFeatured: { type: Boolean, default: false, index: true },
    featuredPriority: { type: Number },
    featuredImage: { type: String },
    averageRating: { type: Number, default: 0 },
    numberOfReviews: { type: Number, default: 0 },
    // Dynamic Attributes
    attributes: [productAttributeSchema],
    // Brand Info
    brand: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: `${constants_1.default.DB.ATTRIBUTE}_brand`,
    },
    // Marketing and SEO
    metaTitle: { type: String },
    metaDescription: { type: String },
    images: [{ type: String }],
    // Relations
    reviews: [{ type: mongoose_1.Schema.ObjectId, ref: constants_1.default.DB.REVIEW }],
    inventoryDetails: inventory_model_1.inventorySchema,
    // Tags
    tags: [{ type: String, index: true }],
    searchKeywords: [{ type: String, index: true }],
    notifyMe: [{ type: mongoose_1.Schema.Types.ObjectId, ref: constants_1.default.DB.USER }],
}, {
    timestamps: true,
});
// Category Inventory Report
productSchema.static("getCategoryInventoryReport", function () {
    return this.aggregate([
        {
            $lookup: {
                from: constants_1.default.DB.CATEGORY,
                localField: "category",
                foreignField: "_id",
                as: "categoryInfo",
            },
        },
        { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
        {
            $addFields: {
                isLowStock: {
                    $lt: [
                        "$inventoryDetails.remainingStock",
                        "$inventoryDetails.reorderPoint",
                    ],
                },
                isOutOfStock: {
                    $lte: ["$inventoryDetails.remainingStock", 0],
                },
            },
        },
        {
            $group: {
                _id: "$categoryInfo.name",
                totalItems: { $sum: 1 },
                totalStock: { $sum: "$inventoryDetails.remainingStock" },
                lowStockItems: {
                    $sum: { $cond: ["$isLowStock", 1, 0] },
                },
                outOfStockItems: {
                    $sum: { $cond: ["$isOutOfStock", 1, 0] },
                },
            },
        },
        {
            $project: {
                _id: 0,
                category: "$_id",
                totalItems: 1,
                totalStock: 1,
                lowStockItems: 1,
                outOfStockItems: 1,
            },
        },
        { $sort: { category: 1 } },
    ]);
});
// Product Inventory Report
productSchema.static("getProductInventoryReport", function () {
    return this.aggregate([
        {
            $lookup: {
                from: constants_1.default.DB.CATEGORY,
                localField: "category",
                foreignField: "_id",
                as: "categoryInfo",
            },
        },
        { $unwind: { path: "$categoryInfo", preserveNullAndEmptyArrays: true } },
        {
            $addFields: {
                status: {
                    $switch: {
                        branches: [
                            {
                                case: { $lte: ["$inventoryDetails.remainingStock", 0] },
                                then: "Out of Stock",
                            },
                            {
                                case: {
                                    $lt: [
                                        "$inventoryDetails.remainingStock",
                                        "$inventoryDetails.reorderPoint",
                                    ],
                                },
                                then: "Low Stock",
                            },
                            {
                                case: {
                                    $gte: [
                                        "$inventoryDetails.remainingStock",
                                        "$inventoryDetails.reorderPoint",
                                    ],
                                },
                                then: "In Stock",
                            },
                        ],
                    },
                },
            },
        },
        {
            $project: {
                _id: 0,
                productName: "$name",
                category: "$categoryInfo.name",
                currentStock: "$inventoryDetails.remainingStock",
                minimumStock: "$inventoryDetails.reorderPoint",
                status: 1,
            },
        },
        { $sort: { category: 1, productName: 1 } },
    ]);
});
productSchema.pre("findOneAndUpdate", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        const update = this.getUpdate();
        const subCategoryId = (_a = update === null || update === void 0 ? void 0 : update.$set) === null || _a === void 0 ? void 0 : _a.subCategory;
        const categoryId = (_b = update === null || update === void 0 ? void 0 : update.$set) === null || _b === void 0 ? void 0 : _b.category;
        if (subCategoryId && categoryId) {
            try {
                // Find the product being updated
                const product = yield this.model.findOne(this.getQuery());
                if (!product) {
                    throw new Error(`Product not found`);
                }
                // Find the category and its subcategories
                const category = yield category_model_1.Category.findById(categoryId);
                if (!category) {
                    throw new Error(`Category not found for product ${product._id}`);
                }
                // Find the matching subcategory
                const matchingSubCategory = category.subCategories.find((sub) => sub._id.toString() === subCategoryId.toString());
                console.log(matchingSubCategory);
                if (!matchingSubCategory) {
                    console.warn(`Invalid subcategory for product ${product._id}`);
                    update.subCategory = subCategoryId; // Set subCategories to null if no match is found
                }
                else {
                    update.subCategory = matchingSubCategory; // Assign the valid subcategory ID
                }
            }
            catch (error) {
                console.error(`Error validating subcategory for product:`, error);
                next(error);
            }
        }
        next();
    });
});
productSchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        const product = this;
        // Only proceed if the subCategory field is being modified
        if (product.isModified("subCategory")) {
            try {
                // Find the category and its subcategories
                const category = yield category_model_1.Category.findById(product.category);
                if (!category) {
                    throw new Error(`Category not found for product ${product._id}`);
                }
                // Find the matching subcategory
                const matchingSubCategory = category.subCategories.find((sub) => sub._id.toString() === product.subCategory.toString());
                if (!matchingSubCategory) {
                    console.warn(`Invalid subcategory for product ${product._id}`);
                }
                else {
                    product.subCategory = matchingSubCategory; // Assign the valid subcategory ID
                }
            }
            catch (error) {
                console.error(`Error validating subcategory for product ${product._id}:`, error);
                next(error);
            }
        }
        next();
    });
});
productSchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isNew && !this.isModified("name"))
            return next();
        try {
            // Fetch category details
            const category = yield category_model_1.Category.findById(this.category);
            if (!category) {
                throw new Error("Category not found");
            }
            // Find the matching subcategory from the embedded array
            const subCategory = category.subCategories.find((sub) => sub._id.toString() === this.subCategory._id.toString());
            if (!subCategory) {
                new Error("Subcategory not found in the category");
                return;
            }
            // Use the categoryCode and subCategoryCode instead of name prefixes
            const categoryPrefix = category.categoryCode.substring(0, 3);
            const subCategoryPrefix = subCategory.subCategoryCode.substring(0, 3);
            const productPrefix = this.name.substring(0, 2).toUpperCase();
            // Generate a unique counter for SKU
            const counterId = `sku_${categoryPrefix}_${subCategoryPrefix}_${productPrefix}`;
            const counter = yield counter_model_1.Counter.findByIdAndUpdate(counterId, { $inc: { seq: 1 } }, { new: true, upsert: true });
            // Generate SKU using the category and subcategory codes
            // e.g., "ELE_PHO_PR001" (Electronics_Phones_Product001)
            this.sku = `${categoryPrefix}_${subCategoryPrefix}_${productPrefix}${counter.seq
                .toString()
                .padStart(3, "0")}`;
            next();
        }
        catch (error) {
            next(error);
        }
    });
});
// productSchema.post<IProductDocument>("save", async function (product) {
//   try {
//     const supplier = await Supplier.findById(product.supplier);
//     if (!supplier) {
//       throw new Error("Supplier not found");
//     }
//     await Supplier.findByIdAndUpdate(product.supplier, {
//       $push: { products: product._id },
//     });
//     return;
//   } catch (error) {
//     console.error(error as any);
//     return;
//   }
// });
// productSchema.virtual("discountPrice").get(async function (
//   this: IProductDocument,
// ) {
//   if (this.discountCategory === "brand") {
//     const discount = await DiscountBrandModel.findOne({ isActive: true });
//     if (!discount) {
//       return 0;
//     }
//     return discount.discount;
//   } else if (this.discountCategory === "individual") {
//     const individual = await DiscountIndividualModel.findOne({
//       isActive: true,
//     });
//     if (!individual) {
//       return 0;
//     }
//     return individual.discount;
//   } else if (this.discountCategory === "category") {
//     const category = await DiscountCategoryModel.findOne({ isActive: true });
//     if (!category) {
//       return 0;
//     }
//     return category.discount;
//   }
//   return 0;
// });
productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });
exports.Product = mongoose_1.default.model(constants_1.default.DB.PRODUCT, productSchema);
