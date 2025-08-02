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
const banner_model_1 = __importDefault(require("../../models/banner.model"));
const resolvers = {
    Query: {
        // Get a banner by its ID
        getBannerById: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            return banner_model_1.default.findById(id)
                .populate("category")
                .populate("brand")
                .populate("product");
        }),
        // Get all banners, optionally sorted by priority
        getAllBanners: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { sortByPriority }) {
            let query = banner_model_1.default.find()
                .populate("category")
                .populate("brand")
                .populate("product").sort('-createdAt');
            if (sortByPriority) {
                query = query.sort({ priority: -1 });
            }
            return yield query.exec();
        }),
        // Get banners by product ID
        getBannersByProductId: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { productId, sortByPriority }) {
            let query = banner_model_1.default.find({ product: productId })
                .populate("category")
                .populate("brand")
                .populate("product");
            if (sortByPriority) {
                query = query.sort({ priority: -1 });
            }
            return yield query.exec();
        }),
        // Get banners by category ID
        getBannersByCategoryId: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { categoryId, sortByPriority }) {
            let query = banner_model_1.default.find({ category: categoryId })
                .populate("category")
                .populate("brand")
                .populate("product");
            if (sortByPriority) {
                query = query.sort({ priority: -1 });
            }
            return yield query.exec();
        }),
        // Get banners by subcategory ID
        getBannersBySubCategoryId: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { subCategoryId, sortByPriority }) {
            let query = banner_model_1.default.find({ subCategory: subCategoryId })
                .populate("category")
                .populate("brand")
                .populate("product");
            if (sortByPriority) {
                query = query.sort({ priority: -1 });
            }
            return yield query.exec();
        }),
    },
};
exports.default = resolvers;
