"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushNotification = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = __importDefault(require("../constants"));
const pushNotificationSchema = new mongoose_1.Schema({
    token: { type: String, required: true, index: true },
    title: { type: String, required: true },
    body: { type: mongoose_1.Schema.Types.Mixed, required: true },
    type: { type: String, required: true },
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: constants_1.default.DB.USER,
        required: false,
        index: true,
    },
    isRead: {
        type: Boolean
    },
    createdAt: { type: Date, index: true },
    notificationStatus: { type: String, required: false, default: "pending" },
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: constants_1.default.DB.USER },
    updatedBy: { type: mongoose_1.Schema.Types.ObjectId, ref: constants_1.default.DB.USER },
}, {
    timestamps: true,
});
// Pre-save middleware to set createdAt in UTC
pushNotificationSchema.pre("save", function (next) {
    if (!this.createdAt) {
        this.createdAt = new Date(); // Store in UTC
    }
    next();
});
// Export the model
exports.PushNotification = (0, mongoose_1.model)(constants_1.default.DB.NOTIFICATIONS, pushNotificationSchema);
