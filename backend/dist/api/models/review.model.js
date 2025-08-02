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
exports.Review = exports.reviewSchema = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
const user_model_1 = require("./user.model");
const product_model_1 = require("./product.model");
exports.reviewSchema = new mongoose_1.Schema({
    product: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.PRODUCT,
        required: true,
    },
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
        required: true,
        index: true,
    },
    rating: {
        type: Number,
        required: true,
        min: [1, "Rating must be at least 1"],
        max: [5, "Rating cannot be more than 5"],
    },
    reviewText: {
        type: String,
        trim: true,
        maxlength: [500, "Review text cannot be longer than 500 characters"],
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});
// Validate product and user existence before saving
exports.reviewSchema.pre("save", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (this.isNew) {
            try {
                const [Product, User] = yield Promise.all([
                    mongoose_1.default.model(constants_1.default.DB.PRODUCT).findById(this.product),
                    mongoose_1.default.model(constants_1.default.DB.USER).findById(this.user),
                ]);
                if (!Product) {
                    throw new Error("Referenced product not found");
                }
                if (!User) {
                    throw new Error("Referenced user not found");
                }
            }
            catch (error) {
                return next(error);
            }
        }
        next();
    });
});
// Update product's average rating after review is saved
exports.reviewSchema.post("save", function (doc) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const [product, user] = yield Promise.all([
                product_model_1.Product.findById(this.product),
                user_model_1.User.findById(this.user),
            ]);
            if (user) {
                if (!user.reviews)
                    user.reviews = [];
                user.reviews.push(this._id);
                yield user.save();
            }
            const stats = yield this.model(constants_1.default.DB.REVIEW).aggregate([
                { $match: { product: this.product } },
                {
                    $group: {
                        _id: "$product",
                        averageRating: { $avg: "$rating" },
                        numberOfReviews: { $sum: 1 },
                    },
                },
            ]);
            if (stats.length > 0 && product) {
                product.averageRating = Math.round(stats[0].averageRating * 10) / 10;
                product.numberOfReviews = stats[0].numberOfReviews;
                if (!product.reviews) {
                    product.reviews = [];
                }
                product.reviews.push(doc._id);
                yield product.save();
            }
        }
        catch (error) {
            console.error("Error updating product rating:", error);
        }
    });
});
exports.Review = mongoose_1.default.model(constants_1.default.DB.REVIEW, exports.reviewSchema);
