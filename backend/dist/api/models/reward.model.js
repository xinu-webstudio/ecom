"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.purchaseReward = exports.pointPerReferral = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
const purchaseRewardSchema = new mongoose_1.Schema({
    isActive: { type: Boolean, default: false },
    earned: {
        point: { type: Number, required: true },
        cash: { type: Number, required: true },
    },
    equivalence: {
        point: { type: Number, required: true },
        cash: { type: Number, required: true },
    },
});
const pointPerReferralSchema = new mongoose_1.Schema({
    isActive: { type: Boolean, default: false },
    point: { type: Number, required: true },
    cash: { type: Number, required: true },
});
exports.pointPerReferral = (0, mongoose_1.model)(`${constants_1.default.DB.REWARD}_pointPerReferral`, pointPerReferralSchema);
exports.purchaseReward = (0, mongoose_1.model)(`${constants_1.default.DB.REWARD}_purchaseReward`, purchaseRewardSchema);
