"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_middleware_1 = require("../middlewares/auth.middleware");
const category_model_1 = require("../models/category.model");
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const fileHandler_1 = require("../utilities/fileHandler");
const multer_1 = require("../utilities/multer");
const router = (0, createModelRoute_1.default)("/category", category_model_1.Category, {
    create: [
        auth_middleware_1.isAuthenticated,
        auth_middleware_1.isAdmin,
        multer_1.upload.any(),
        fileHandler_1.processNestedFiles,
    ],
    update: [
        auth_middleware_1.isAuthenticated,
        auth_middleware_1.isAdmin,
        multer_1.upload.any(),
        fileHandler_1.processNestedFiles,
    ],
});
exports.default = router;
