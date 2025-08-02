"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventorySchema = void 0;
const mongoose_1 = require("mongoose");
exports.inventorySchema = new mongoose_1.Schema({
    unit: {
        type: String,
        enum: ['ml', 'gm', 'pcs'],
        default: 'pcs',
    },
    reorderPoint: {
        type: Number,
        min: 0,
        default: 0,
        validate: {
            validator: Number.isInteger,
            message: 'Reorder point must be a non-negative integer',
        },
    },
    remainingStock: {
        type: Number,
        min: 0,
        default: 0,
        validate: {
            validator: Number.isInteger,
            message: 'Remaining stock must be a non-negative integer',
        },
    },
    usedStock: {
        type: Number,
        min: 0,
        default: 0,
        validate: {
            validator: Number.isInteger,
            message: 'Used stock must be a non-negative integer',
        },
    },
    totalStock: {
        type: Number,
        default: 0,
        min: 0,
    },
}, { id: false, timestamps: true });
