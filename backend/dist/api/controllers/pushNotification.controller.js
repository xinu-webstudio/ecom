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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendNotificationToAdmin = exports.bulkNotification = exports.pushNotificationController = void 0;
const formatRes_1 = require("../utilities/formatRes");
const firebaseAdmin_1 = __importDefault(require("../../config/firebaseAdmin"));
const pushNotification_model_1 = require("../models/pushNotification.model");
const logger_1 = require("../../utils/logger");
const user_model_1 = require("../models/user.model");
const pushNotificationController = {
    create: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        try {
            const data = req.body;
            const pushNotificationData = __rest(data, []);
            if (!pushNotificationData.token) {
                (0, formatRes_1.formatResponse)(res, 404, false, "FCM Token not found");
            }
            const message = {
                token: pushNotificationData.token,
                notification: {
                    title: pushNotificationData.title,
                    body: JSON.stringify(pushNotificationData.body),
                },
                data: {
                    type: pushNotificationData.type,
                },
            };
            try {
                yield firebaseAdmin_1.default.messaging().send(message);
                const pushNot = yield pushNotification_model_1.PushNotification.create(Object.assign(Object.assign({}, pushNotificationData), { createdBy: (_a = req.user) === null || _a === void 0 ? void 0 : _a.id }));
                return (0, formatRes_1.formatResponse)(res, 201, true, "Successfully Created", pushNot);
            }
            catch (error) {
            }
        }
        catch (error) {
            logger_1.logger.error("Push Notification creation error:", error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to create Push Notification", error);
        }
    }),
    getAll: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const _a = req.query, { limit = "20", page = "1", user } = _a, rest = __rest(_a, ["limit", "page", "user"]);
            const limittt = Math.max(parseInt(limit, 10), 1);
            const currentPage = Math.max(parseInt(page, 10), 1);
            const skip = (currentPage - 1) * limittt;
            const query = {};
            if (user && user !== undefined) {
                query.user = user;
            }
            Object.keys(rest).forEach((key) => {
                query[key] = rest[key];
            });
            const totalData = yield pushNotification_model_1.PushNotification.countDocuments(query);
            const pushNotification = yield pushNotification_model_1.PushNotification.find(query)
                .sort("-createdAt")
                .skip(skip)
                .limit(limittt);
            const response = {
                notification: pushNotification,
                pagination: {
                    total: totalData,
                    page: currentPage,
                    limit: limittt || totalData,
                    pages: limittt ? Math.ceil(totalData / limittt) : 1,
                    user,
                },
            };
            return (0, formatRes_1.formatResponse)(res, 200, true, "Push Notification fetched", response);
        }
        catch (error) {
            logger_1.logger.error("Push Notification fetch error:", error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to fetch Push Notification", error);
        }
    }),
    getById: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const pushNot = yield pushNotification_model_1.PushNotification.findById(req.params.id);
            if (!pushNot)
                return (0, formatRes_1.formatResponse)(res, 404, false, "Push Notification not found");
            return (0, formatRes_1.formatResponse)(res, 200, true, "Push Notification fetched", pushNot);
        }
        catch (error) {
            logger_1.logger.error("Push Notification fetch error:", error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to fetch Push Notification", error);
        }
    }),
    update: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const updateData = __rest(req.body, []);
            const oldData = yield pushNotification_model_1.PushNotification.findById(req.params.id);
            if (!oldData) {
                (0, formatRes_1.formatResponse)(res, 404, false, "Push Notification not found");
                return;
            }
            const pusNotification = yield pushNotification_model_1.PushNotification.findByIdAndUpdate(req.params.id, updateData, {
                new: true,
            });
            // .populate("user", "name email");
            if (!pusNotification)
                return (0, formatRes_1.formatResponse)(res, 404, false, "Push Notification not found");
            return (0, formatRes_1.formatResponse)(res, 200, true, "Push Notification updated", pusNotification);
        }
        catch (error) {
            logger_1.logger.error("Push Notification update error:", error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to update Push Notification", error);
        }
    }),
    delete: (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { id } = req.query;
            const multiId = Array.isArray(id) ? id : JSON.parse(id || "[]");
            const submissionPromises = multiId.map((id) => __awaiter(void 0, void 0, void 0, function* () {
                const res = yield pushNotification_model_1.PushNotification.findById(id);
                if (!res) {
                    console.warn(`ID ${id} not found.`);
                    return null;
                }
                return res.deleteOne();
            }));
            const results = yield Promise.all(submissionPromises);
            return (0, formatRes_1.formatResponse)(res, 200, true, `You have Deleted ${results.filter(Boolean).length} data`);
        }
        catch (error) {
            logger_1.logger.error("Deletion error:", error);
            return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to delete");
        }
    }),
};
exports.pushNotificationController = pushNotificationController;
const bulkNotification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = req.body;
        const { user } = data, pushNotificationData = __rest(data, ["user"]);
        if (!user || !Array.isArray(user) || user.length === 0) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "No users provided for notification");
        }
        const notificationPromises = user.map((userItem) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            const { _id, FCMToken } = userItem;
            if (!FCMToken) {
                logger_1.logger.warn(`User ${_id} does not have an FCMToken`);
                return;
            }
            const message = {
                token: FCMToken,
                notification: {
                    title: pushNotificationData.title,
                    body: pushNotificationData.body,
                },
                data: {
                    type: pushNotificationData.type,
                },
            };
            yield firebaseAdmin_1.default.messaging().send(message);
            const pushNot = yield pushNotification_model_1.PushNotification.create(Object.assign(Object.assign({}, pushNotificationData), { user: _id, token: FCMToken, createdBy: (_a = req.user) === null || _a === void 0 ? void 0 : _a.id }));
            return pushNot;
        }));
        const results = yield Promise.all(notificationPromises);
        const successfulNotifications = results.filter((result) => result !== undefined);
        return (0, formatRes_1.formatResponse)(res, 200, true, `Notifications sent successfully to ${successfulNotifications.length} users`, successfulNotifications);
    }
    catch (error) {
        logger_1.logger.error("Bulk notification error:", error);
        return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to send notifications", error);
    }
});
exports.bulkNotification = bulkNotification;
const sendNotificationToAdmin = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = req.body;
        const pushNotificationData = __rest(data, []);
        // Fetch admin users (assuming you have a way to identify admin users)
        const adminUsers = yield user_model_1.User.find({ role: 'admin' }); // Adjust this query based on your user model
        if (!adminUsers || adminUsers.length === 0) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "No admin users found");
        }
        const notificationPromises = adminUsers.map((adminUser) => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            const { _id, FCMToken } = adminUser;
            if (!FCMToken) {
                logger_1.logger.warn(`Admin user ${_id} does not have an FCMToken`);
                return;
            }
            pushNotificationData.body = JSON.stringify(pushNotificationData.body);
            const message = {
                token: FCMToken,
                notification: {
                    title: pushNotificationData.title,
                    body: pushNotificationData.body,
                },
                data: {
                    type: pushNotificationData.type,
                },
            };
            yield firebaseAdmin_1.default.messaging().send(message);
            const pushNot = yield pushNotification_model_1.PushNotification.create(Object.assign(Object.assign({}, pushNotificationData), { user: _id, token: FCMToken, createdBy: (_a = req.user) === null || _a === void 0 ? void 0 : _a.id }));
            return pushNot;
        }));
        const results = yield Promise.all(notificationPromises);
        const successfulNotifications = results.filter((result) => result !== undefined);
        return (0, formatRes_1.formatResponse)(res, 200, true, `Notifications sent successfully to ${successfulNotifications.length} admin users`, successfulNotifications);
    }
    catch (error) {
        logger_1.logger.error("Admin notification error:", error);
        return (0, formatRes_1.formatResponse)(res, 500, false, "Failed to send notifications to admin", error);
    }
});
exports.sendNotificationToAdmin = sendNotificationToAdmin;
