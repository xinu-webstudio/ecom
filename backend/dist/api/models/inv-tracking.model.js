"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryTracking = exports.InventoryActionType = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
var InventoryActionType;
(function (InventoryActionType) {
    InventoryActionType["PURCHASE"] = "PURCHASE";
    InventoryActionType["PURCHASE_UPDATE"] = "PURCHASE_UPDATE";
    InventoryActionType["PURCHASE_DELETE"] = "PURCHASE_DELETE";
    InventoryActionType["PURCHASE_RETURNED"] = "PURCHASE_RETURNED";
    InventoryActionType["ADJUSTMENT"] = "ADJUSTMENT";
    InventoryActionType["RETURN"] = "RETURN";
    InventoryActionType["SALE"] = "SALE";
    InventoryActionType["DAMAGE"] = "DAMAGE";
    InventoryActionType["OTHER"] = "OTHER";
})(InventoryActionType || (exports.InventoryActionType = InventoryActionType = {}));
const InventoryTrackingSchema = new mongoose_1.Schema({
    product: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.PRODUCT,
        required: true,
    },
    variant: {
        type: mongoose_1.Schema.Types.ObjectId,
    },
    actionType: {
        type: String,
        enum: Object.values(InventoryActionType),
        required: true,
    },
    quantityChange: {
        type: Number,
        required: true,
    },
    source: {
        type: {
            type: String,
            required: true,
        },
        id: {
            type: mongoose_1.Schema.Types.ObjectId,
            required: true,
        },
    },
    metadata: {
        type: mongoose_1.Schema.Types.Mixed, // Flexible field for additional data
    },
}, { timestamps: true });
exports.InventoryTracking = (0, mongoose_1.model)("InventoryTracking", InventoryTrackingSchema);
