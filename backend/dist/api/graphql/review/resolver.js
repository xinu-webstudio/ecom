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
exports.resolvers = void 0;
const review_model_1 = require("../../models/review.model");
exports.resolvers = {
    Query: {
        // Get all reviews
        review: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            return review_model_1.Review.findById(id).populate('product').populate('user');
        }),
        // Get a review by ID
        reviews: () => __awaiter(void 0, void 0, void 0, function* () {
            return review_model_1.Review.find().populate('product').populate('user');
        }),
        // Get reviews by user ID
        reviewsByProduct: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { productId }) {
            return review_model_1.Review.find({ product: productId }).populate('product').populate('user');
        }),
        // Get reviews by product ID
        reviewsByUser: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { userId }) {
            return review_model_1.Review.find({ user: userId }).populate('product').populate('user');
        }),
    },
};
exports.default = exports.resolvers;
