"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const createControllerRoute_1 = __importDefault(require("../utilities/createControllerRoute"));
const pushNotification_controller_1 = require("../controllers/pushNotification.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
const mainRouter = (0, createControllerRoute_1.default)("/push-notification", pushNotification_controller_1.pushNotificationController, {
    getAll: [auth_middleware_1.isAuthenticated],
    getById: [auth_middleware_1.isAuthenticated],
    create: [auth_middleware_1.isAuthenticated],
    update: [auth_middleware_1.isAuthenticated],
});
router.delete("/push-notification", auth_middleware_1.isAuthenticated, pushNotification_controller_1.pushNotificationController.delete);
router.post("/admin-notification", auth_middleware_1.isAuthenticated, pushNotification_controller_1.sendNotificationToAdmin);
router.post("/push-notification/bulk", auth_middleware_1.isAuthenticated, pushNotification_controller_1.bulkNotification);
router.use(mainRouter);
exports.default = router;
