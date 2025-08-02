"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const banner_model_1 = __importDefault(require("../models/banner.model"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const multer_1 = require("../utilities/multer");
const fileHandler_1 = require("../utilities/fileHandler");
const bannerRouter = (0, createModelRoute_1.default)("/banner", banner_model_1.default, {
    create: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, multer_1.upload.any(), fileHandler_1.processFilesMiddleware],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, multer_1.upload.any(), fileHandler_1.processFilesMiddleware],
});
exports.default = bannerRouter;
