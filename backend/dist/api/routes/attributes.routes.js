"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_middleware_1 = require("../middlewares/auth.middleware");
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const attribute_model_1 = require("../models/attribute.model");
const express_1 = require("express");
const multer_1 = require("../utilities/multer");
let routeName = "/attributes";
const middlewares = {
    create: [auth_middleware_1.isAuthenticated, multer_1.upload.any(), auth_middleware_1.isAdmin],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    delete: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
};
const brandRouter = (0, createModelRoute_1.default)(`${routeName}/brand`, attribute_model_1.BrandModel, middlewares);
const voucherRouter = (0, createModelRoute_1.default)(`${routeName}/voucher`, attribute_model_1.VoucherModel, middlewares);
routeName = "/discounts";
const discountBrandRouter = (0, createModelRoute_1.default)(`${routeName}/brand`, attribute_model_1.DiscountBrandModel, middlewares);
const discountCategoryRouter = (0, createModelRoute_1.default)(`${routeName}/category`, attribute_model_1.DiscountCategoryModel, middlewares);
const discountIndividualRouter = (0, createModelRoute_1.default)(`${routeName}/individual`, attribute_model_1.DiscountIndividualModel, middlewares);
const router = (0, express_1.Router)();
router.use(brandRouter);
router.use(voucherRouter);
router.use(discountBrandRouter);
router.use(discountCategoryRouter);
router.use(discountIndividualRouter);
exports.default = router;
