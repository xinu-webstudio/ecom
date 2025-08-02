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
exports.PointUsageConfig = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
const pointUsageConfigSchema = new mongoose_1.Schema({
    isEnabled: {
        type: Boolean,
        default: true,
        required: true,
    },
    minimumPointsRequired: {
        type: Number,
        default: 10,
        min: 1,
        required: true,
    },
    maximumPointsPerOrder: {
        type: Number,
        default: 10000,
        min: 1,
        required: true,
    },
    maximumUsagePercentage: {
        type: Number,
        default: 50, // 50% of order total
        min: 1,
        max: 100,
        required: true,
    },
    minimumOrderAmount: {
        type: Number,
        default: 100, // Minimum ₹100 order to use points
        min: 0,
        required: true,
    },
    pointsToSkipDeliveryFee: {
        type: Number,
        default: 500, // 500 points to skip delivery fee
        min: 0,
        required: true,
    },
    allowPartialPayment: {
        type: Boolean,
        default: true,
        required: true,
    },
}, {
    timestamps: true,
});
// Ensure only one active configuration exists
pointUsageConfigSchema.index({ isEnabled: 1 }, {
    unique: true,
    partialFilterExpression: { isEnabled: true }
});
// Static method to get active configuration
pointUsageConfigSchema.statics.getActiveConfig = function () {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.findOne({ isEnabled: true });
    });
};
// Static method to create default configuration if none exists
pointUsageConfigSchema.statics.ensureDefaultConfig = function () {
    return __awaiter(this, void 0, void 0, function* () {
        const existingConfig = yield this.findOne({ isEnabled: true });
        if (!existingConfig) {
            return yield this.create({
                isEnabled: true,
                minimumPointsRequired: 10,
                maximumPointsPerOrder: 10000,
                maximumUsagePercentage: 50,
                minimumOrderAmount: 100,
                pointsToSkipDeliveryFee: 500,
                allowPartialPayment: true,
            });
        }
        return existingConfig;
    });
};
// Pre-save hook to ensure only one active configuration
pointUsageConfigSchema.pre('save', function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (this.isEnabled && this.isModified('isEnabled')) {
            // Disable all other configurations
            yield this.constructor.updateMany({ _id: { $ne: this._id }, isEnabled: true }, { isEnabled: false });
        }
        next();
    });
});
exports.PointUsageConfig = (0, mongoose_1.model)(`${constants_1.default.DB.REWARD}_pointUsageConfig`, pointUsageConfigSchema);
