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
const product_model_1 = require("../../models/product.model");
const mongoose_1 = __importDefault(require("mongoose"));
const order_model_1 = require("../../models/order.model");
const resolvers = {
    Query: {
        getAllProducts: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { pagination }) {
            try {
                const page = (pagination === null || pagination === void 0 ? void 0 : pagination.page) || 1;
                const limit = (pagination === null || pagination === void 0 ? void 0 : pagination.limit) || 10;
                const offset = (page - 1) * limit;
                // Get total count for pagination info
                const totalCount = yield product_model_1.Product.countDocuments();
                const totalPages = Math.ceil(totalCount / limit);
                // Fetch paginated products
                const products = yield product_model_1.Product.find()
                    .populate("brand")
                    .populate({
                    path: "category",
                    select: "name description isActive categoryCode subCategories images",
                })
                    .populate({ path: "reviews", populate: "user" })
                    .skip(offset)
                    .sort("-createdAt")
                    .limit(limit + 1);
                if (!products) {
                    throw new Error("No products found");
                }
                // Check if there are more results
                const hasMore = products.length > limit;
                const paginatedProducts = products.slice(0, limit); // Remove the extra item
                // Process each product to validate subcategory
                return {
                    products: paginatedProducts,
                    totalCount,
                    hasMore,
                    currentPage: page,
                    totalPages,
                };
            }
            catch (error) {
                console.error("Error fetching products:", error);
                throw new Error("Failed to fetch products");
            }
        }),
        getProduct: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                // Fetch the product by ID with populated fields
                const product = yield product_model_1.Product.findById(id)
                    .populate({
                    path: "category",
                    select: "name description isActive categoryCode subCategories images",
                })
                    .populate({ path: "reviews", populate: "user" })
                    .populate("brand")
                    .exec();
                if (!product) {
                    throw new Error("Product not found");
                }
                // Validate subcategory exists in the populated category
                const productObj = product.toObject();
                // if (
                //   productObj.category &&
                //   Array.isArray(productObj.category.subCategories)
                // ) {
                //   const matchingSubCategory = productObj.category.subCategories.find(
                //     (sub: any) =>
                //       sub._id.toString() === productObj.subCategory.toString(),
                //   );
                //
                //   if (!matchingSubCategory) {
                //     console.warn(`Invalid subcategory for product ${productObj._id}`);
                //     productObj.subCategory = null;
                //   }
                // }
                // Format the product data to match the GraphQL schema
                return Object.assign(Object.assign({}, productObj), { createdAt: product.createdAt.toISOString(), updatedAt: product.updatedAt.toISOString() });
            }
            catch (error) {
                console.error("Error fetching product:", error);
                throw new Error("Failed to fetch product");
            }
        }),
        getProductsByCategory: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { input }) {
            const { categoryId, subCategory, brand, page = 1, limit = 10, sortBy = "-createdAt", sortOrder = -1, priceRange, attributes, tags, } = input;
            const query = {};
            // Build query conditions
            if (categoryId && mongoose_1.default.isValidObjectId(categoryId)) {
                query.category = new mongoose_1.default.Types.ObjectId(categoryId);
            }
            if (brand && mongoose_1.default.isValidObjectId(brand)) {
                query.brand = new mongoose_1.default.Types.ObjectId(brand);
            }
            if (subCategory && mongoose_1.default.isValidObjectId(subCategory)) {
                query["subCategory._id"] = new mongoose_1.default.Types.ObjectId(subCategory);
            }
            // Price range filter
            if (priceRange) {
                query.sellingPrice = {
                    $gte: priceRange.min || 0,
                    $lte: priceRange.max || Number.MAX_SAFE_INTEGER,
                };
            }
            // Attributes filter
            if (attributes === null || attributes === void 0 ? void 0 : attributes.length) {
                query.attributes = {
                    $elemMatch: {
                        $or: attributes.map((attr) => ({
                            name: attr.name,
                            value: attr.value,
                        })),
                    },
                };
            }
            // Tags filter
            if (tags === null || tags === void 0 ? void 0 : tags.length) {
                query.tags = { $in: tags };
            }
            // Pagination calculations
            const skip = (page - 1) * limit;
            try {
                // Fetch total count first
                const total = yield product_model_1.Product.countDocuments(query);
                // Fetch products with full population
                const products = yield product_model_1.Product.find(query)
                    .populate({
                    path: "category",
                    select: "name", // Only select necessary fields
                })
                    .populate({
                    path: "reviews",
                    populate: {
                        path: "user",
                        select: "name", // Only select necessary fields
                    },
                })
                    .sort({ [sortBy]: sortOrder, _id: -1 })
                    .skip(skip)
                    .limit(limit);
                // Calculate pagination metadata
                const totalPages = Math.ceil(total / limit);
                const hasMore = page < totalPages;
                return {
                    products,
                    totalCount: total,
                    hasMore,
                    currentPage: page,
                    totalPages,
                };
            }
            catch (error) {
                console.error("Error fetching products:", error);
                throw new Error("Failed to fetch products");
            }
        }),
        getCategorizedProductsByBadges: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { badges = [], limit = 5 }) {
            try {
                // Default badges if none provided
                const badgesToUse = badges.length > 0
                    ? badges
                    : ["Featured", "Best Sellers", "New Arrivals", "Hot Deals"];
                // Get products for each badge type
                const badgeCategories = yield Promise.all(badgesToUse.map((badge) => __awaiter(void 0, void 0, void 0, function* () {
                    const products = yield product_model_1.Product.find({
                        badges: [badge],
                        isActive: true,
                    })
                        .populate("category")
                        .populate("brand")
                        .sort({ featuredPriority: -1, createdAt: -1 })
                        .limit(limit);
                    return {
                        badge,
                        products,
                    };
                })));
                return badgeCategories;
            }
            catch (error) {
                console.error("Error fetching categorized products by badges:", error);
                throw new Error("Failed to fetch categorized products");
            }
        }),
        getTopProducts: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { input }) {
            const topProducts = yield order_model_1.Order.aggregate([
                { $unwind: "$orderedProducts" },
                {
                    $group: {
                        _id: "$orderedProducts.product",
                        totalQuantity: { $sum: "$orderedProducts.quantity" },
                        totalOrders: { $sum: 1 },
                    },
                },
                { $sort: { totalQuantity: -1 } },
                { $limit: 5 },
                {
                    $lookup: {
                        from: "products",
                        localField: "_id",
                        foreignField: "_id",
                        as: "productDetails",
                    },
                },
                { $unwind: "$productDetails" },
                {
                    $project: {
                        totalQuantity: 1,
                        totalOrders: 1,
                        productDetails: 1,
                    },
                },
            ]);
            return topProducts;
        }),
    },
};
exports.default = resolvers;
