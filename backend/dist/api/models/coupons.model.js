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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CouponStatus = exports.CouponType = exports.Coupon = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const constants_1 = __importDefault(require("../constants"));
// Enum for Coupon Type
var CouponType;
(function (CouponType) {
    CouponType["Percentage"] = "percentage";
    CouponType["FixedAmount"] = "amount";
})(CouponType || (exports.CouponType = CouponType = {}));
// Enum for Coupon Status
var CouponStatus;
(function (CouponStatus) {
    CouponStatus["Active"] = "active";
    CouponStatus["Inactive"] = "inactive";
})(CouponStatus || (exports.CouponStatus = CouponStatus = {}));
// Coupon Schema Definition
const couponSchema = new mongoose_1.Schema({
    couponCode: { type: String, required: true, unique: true },
    couponType: { type: String, enum: Object.values(CouponType), required: true },
    value: { type: Number, required: true },
    minPurchase: { type: Number, default: 0 },
    maxUsage: { type: Number, default: 100 },
    perUserLimit: { type: Number, default: 1 },
    expiresOn: { type: Date, required: true },
    status: { type: String, enum: Object.values(CouponStatus), default: CouponStatus.Active },
    productRestrictions: { type: [String] },
}, { timestamps: true } // Automatically adds createdAt and updatedAt
);
// Model for Coupon
const Coupon = mongoose_1.default.model(constants_1.default.DB.COUPON, couponSchema);
exports.Coupon = Coupon;
