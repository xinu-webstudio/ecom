"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DriverVerifyHelper = void 0;
const DriverVerifyHelper = ({ FCMToken }) => {
    const acceptNotificationData = notificationMaker({
        FCMToken,
        title: "Dear customer, your driver registeration has been approved. You can now log in to your account and start accepting rides",
        body: "Dear customer, your driver registeration has been approved. You can now log in to your account and start accepting rides",
        type: "registeration"
    });
    const rejectedNotificationData = {
        token: FCMToken,
        notification: {
            title: `Dear customer, your driver registration has been rejected. Please try again to register.`,
            body: "Dear customer, your driver registeration has been rejected. Contact customer support for more information or check at your gmail for more information.",
        },
        data: {
            type: "registeration",
        }
    };
    return { acceptNotificationData, rejectedNotificationData };
};
exports.DriverVerifyHelper = DriverVerifyHelper;
const notificationMaker = ({ FCMToken, title, body, type }) => {
    const acceptNotificationData = {
        token: FCMToken,
        notification: {
            title: title,
            body: body
        },
        data: {
            type: type
        }
    };
    return acceptNotificationData;
};
