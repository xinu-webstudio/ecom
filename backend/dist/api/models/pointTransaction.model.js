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
exports.PointTransaction = exports.PointTransactionSource = exports.PointTransactionType = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
// Transaction types for loyalty points
var PointTransactionType;
(function (PointTransactionType) {
    PointTransactionType["EARNED"] = "EARNED";
    PointTransactionType["REDEEMED"] = "REDEEMED";
    PointTransactionType["EXPIRED"] = "EXPIRED";
    PointTransactionType["ADJUSTED"] = "ADJUSTED";
    PointTransactionType["REFUNDED"] = "REFUNDED";
})(PointTransactionType || (exports.PointTransactionType = PointTransactionType = {}));
// Source types for point transactions
var PointTransactionSource;
(function (PointTransactionSource) {
    PointTransactionSource["ORDER"] = "ORDER";
    PointTransactionSource["REFERRAL"] = "REFERRAL";
    PointTransactionSource["MANUAL"] = "MANUAL";
    PointTransactionSource["REDEMPTION"] = "REDEMPTION";
    PointTransactionSource["EXPIRATION"] = "EXPIRATION";
    PointTransactionSource["REFUND"] = "REFUND";
    PointTransactionSource["SYSTEM"] = "SYSTEM";
})(PointTransactionSource || (exports.PointTransactionSource = PointTransactionSource = {}));
// Point Transaction Schema
const pointTransactionSchema = new mongoose_1.Schema({
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
        required: true,
        index: true
    },
    transactionType: {
        type: String,
        enum: Object.values(PointTransactionType),
        required: true,
        index: true
    },
    points: {
        type: Number,
        required: true,
        validate: {
            validator: function (value) {
                return value !== 0; // Points cannot be zero
            },
            message: 'Points cannot be zero'
        }
    },
    source: {
        type: {
            type: String,
            enum: Object.values(PointTransactionSource),
            required: true
        },
        id: {
            type: mongoose_1.Schema.Types.ObjectId,
            required: false // Optional as some transactions might not have a source ID
        }
    },
    description: {
        type: String,
        required: true,
        maxlength: 500
    },
    balanceAfter: {
        type: Number,
        required: true,
        min: 0 // Balance cannot be negative
    },
    metadata: {
        type: mongoose_1.Schema.Types.Mixed, // Flexible field for additional data
        default: {}
    }
}, {
    timestamps: true
});
// Add compound indexes
pointTransactionSchema.index({ user: 1, createdAt: -1 });
pointTransactionSchema.index({ user: 1, transactionType: 1, createdAt: -1 });
// Static methods for the model
pointTransactionSchema.statics.getUserTransactionHistory = function (userId_1) {
    return __awaiter(this, arguments, void 0, function* (userId, options = {}) {
        const { limit = 50, offset = 0, transactionType, startDate, endDate } = options;
        const query = { user: userId };
        if (transactionType) {
            query.transactionType = transactionType;
        }
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate)
                query.createdAt.$gte = startDate;
            if (endDate)
                query.createdAt.$lte = endDate;
        }
        return this.find(query)
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(offset)
            .populate('source.id')
            .lean();
    });
};
pointTransactionSchema.statics.getUserTransactionSummary = function (userId) {
    return __awaiter(this, void 0, void 0, function* () {
        const pipeline = [
            { $match: { user: new mongoose_1.Types.ObjectId(userId.toString()) } },
            {
                $group: {
                    _id: '$transactionType',
                    totalPoints: { $sum: '$points' },
                    count: { $sum: 1 },
                    lastTransaction: { $max: '$createdAt' }
                }
            }
        ];
        return this.aggregate(pipeline);
    });
};
// Export the model with static methods
exports.PointTransaction = (0, mongoose_1.model)("PointTransaction", pointTransactionSchema);
