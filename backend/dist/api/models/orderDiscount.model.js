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
exports.OrderDiscount = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
const orderDiscountSchema = new mongoose_1.Schema({
    order: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.ORDER,
        required: true,
    },
    discountRule: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.DISCOUNT_RULE,
        required: true,
    },
    discountType: {
        type: String,
        required: true,
        enum: Object.values(constants_1.default.DISCOUNT_TYPE),
    },
    discountValue: {
        type: Number,
        required: true,
        min: 0,
    },
    calculatedDiscount: {
        type: Number,
        required: true,
        min: 0,
    },
    originalAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    finalAmount: {
        type: Number,
        required: true,
        min: 0,
    },
    appliedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});
// Indexes for better query performance
orderDiscountSchema.index({ order: 1 });
orderDiscountSchema.index({ discountRule: 1 });
orderDiscountSchema.index({ appliedAt: -1 });
// Static methods
orderDiscountSchema.statics.getDiscountsByOrder = function (orderId) {
    return this.find({ order: orderId })
        .populate('discountRule')
        .sort({ appliedAt: -1 });
};
orderDiscountSchema.statics.getDiscountsByRule = function (ruleId) {
    return this.find({ discountRule: ruleId })
        .populate('order')
        .sort({ appliedAt: -1 });
};
orderDiscountSchema.statics.getUserDiscountUsage = function (userId, ruleId) {
    return __awaiter(this, void 0, void 0, function* () {
        const pipeline = [
            {
                $lookup: {
                    from: constants_1.default.DB.ORDER,
                    localField: 'order',
                    foreignField: '_id',
                    as: 'orderDetails'
                }
            },
            {
                $unwind: '$orderDetails'
            },
            {
                $match: {
                    'orderDetails.customer': new mongoose_1.default.Types.ObjectId(userId),
                    discountRule: new mongoose_1.default.Types.ObjectId(ruleId)
                }
            },
            {
                $count: 'usage'
            }
        ];
        const result = yield this.aggregate(pipeline);
        return result.length > 0 ? result[0].usage : 0;
    });
};
exports.OrderDiscount = mongoose_1.default.model(constants_1.default.DB.ORDER_DISCOUNT, orderDiscountSchema);
