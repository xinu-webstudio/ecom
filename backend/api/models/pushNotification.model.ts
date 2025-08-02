import { model, Schema } from "mongoose";
import constants from "../constants";
import { INotification } from "../types/pushNotification.types";

const pushNotificationSchema = new Schema<INotification>(
    {
        token: { type: String, required: true, index: true },
        title: { type: String, required: true },
        body: { type: Schema.Types.Mixed, required: true },
        type: { type: String, required: true },
        user: {
            type: Schema.Types.ObjectId,
            ref: constants.DB.USER,
            required: false,
            index: true,
        },
        isRead: {
            type:Boolean
        },
        createdAt: { type: Date, index: true },
        notificationStatus: { type: String, required: false, default: "pending" },
        createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
        updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    },
    {
        timestamps: true,
    }
);

// Pre-save middleware to set createdAt in UTC
pushNotificationSchema.pre("save", function (next) {
    if (!this.createdAt) {
        this.createdAt = new Date(); // Store in UTC
    }
    next();
});

// Export the model
export const PushNotification = model<INotification>(
    constants.DB.NOTIFICATIONS,
    pushNotificationSchema
);