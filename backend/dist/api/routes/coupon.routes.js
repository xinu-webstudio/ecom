"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_middleware_1 = require("../middlewares/auth.middleware");
const coupons_model_1 = require("../models/coupons.model");
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const router = (0, createModelRoute_1.default)('/coupon', coupons_model_1.Coupon, {
    create: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    delete: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin]
});
exports.default = router;
