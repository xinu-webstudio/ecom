"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.freeDelivery = exports.minimumThreshold = exports.distanceRate = exports.flatRate = void 0;
const mongoose_1 = require("mongoose");
const flatRateSchema = new mongoose_1.Schema({
    title: {
        type: String,
    },
    description: {
        type: String,
    },
    flatRate: {
        type: Number,
    },
    isActive: {
        type: Boolean,
        default: false,
    },
    type: {
        type: String,
        default: "flat",
    },
});
const distanceRateSchema = new mongoose_1.Schema({
    perKm: {
        type: Number,
    },
    fee: {
        type: Number,
    },
    type: {
        type: String,
        default: "distance",
    },
});
const minimumThresholdSchema = new mongoose_1.Schema({
    below: {
        type: Number,
    },
    charge: {
        type: Number,
    },
    isActive: {
        type: Boolean,
        default: false,
    },
});
const freeDeliveryThreshold = new mongoose_1.Schema({
    above: {
        type: Number,
    },
    charge: {
        type: Number,
    },
    isActive: {
        type: Boolean,
        default: false,
    },
});
exports.flatRate = (0, mongoose_1.model)("FlatRate", flatRateSchema);
exports.distanceRate = (0, mongoose_1.model)("Distance", distanceRateSchema);
exports.minimumThreshold = (0, mongoose_1.model)("MinimumThreshold", minimumThresholdSchema);
exports.freeDelivery = (0, mongoose_1.model)("FreeDelivery", freeDeliveryThreshold);
