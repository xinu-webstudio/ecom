"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const company_model_1 = require("../models/company.model");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const multer_1 = require("../utilities/multer");
const fileHandler_1 = require("../utilities/fileHandler");
const router = (0, createModelRoute_1.default)("/company", company_model_1.companyModel, {
    create: [auth_middleware_1.isAuthenticated, auth_middleware_1.isSuperAdmin, multer_1.upload.any(), fileHandler_1.processFilesMiddleware],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isSuperAdmin, multer_1.upload.any(), fileHandler_1.processFilesMiddleware],
});
exports.default = router;
