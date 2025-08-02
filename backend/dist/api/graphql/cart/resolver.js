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
const cart_model_1 = __importDefault(require("../../models/cart.model"));
const mongoose_1 = __importDefault(require("mongoose"));
const resolvers = {
    Query: {
        // Resolver to get all carts
        getAllCarts: () => __awaiter(void 0, void 0, void 0, function* () {
            try {
                return cart_model_1.default.find().populate("products.product").populate("user").sort('-createdAt');
                ;
            }
            catch (error) {
                console.error("Error fetching all carts:", error);
                throw new Error("Failed to fetch carts");
            }
        }),
        getByUserId: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                // Validate if id is a valid ObjectId
                if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
                    throw new Error('Invalid user ID format');
                }
                const cart = yield cart_model_1.default
                    .findOne({ user: id })
                    .populate({
                    path: 'products.product',
                })
                    .populate({
                    path: 'user',
                })
                    .lean();
                if (!cart) {
                    throw new Error('Cart not found');
                }
                return cart;
            }
            catch (error) {
                console.error('Error fetching cart by ID:', error);
                throw error instanceof Error ? error : new Error('Failed to fetch cart');
            }
        }),
        // Resolver to get a cart by ID
        getCartById: (_1, _a) => __awaiter(void 0, [_1, _a], void 0, function* (_, { id }) {
            try {
                const cart = yield cart_model_1.default
                    .findById(id)
                    .populate({ path: "products.product", populate: { path: "category brand" } })
                    .populate("user"); // Populate product details if needed
                if (!cart) {
                    throw new Error("Cart not found");
                }
                return cart;
            }
            catch (error) {
                console.error("Error fetching cart by ID:", error);
                throw new Error("Failed to fetch cart");
            }
        }),
    },
};
exports.default = resolvers;
