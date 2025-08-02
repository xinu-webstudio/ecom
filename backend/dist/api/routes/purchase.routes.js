"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_middleware_1 = require("../middlewares/auth.middleware");
const purchase_model_1 = require("../models/purchase.model");
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const express_1 = require("express");
const purchaseReturn_model_1 = require("../models/purchaseReturn.model");
const router = (0, express_1.Router)();
const purchaseRoutes = (0, createModelRoute_1.default)("/purchase", purchase_model_1.PurchaseModel, {
    create: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    delete: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
});
const purchaseReturnRoutes = (0, createModelRoute_1.default)("/purchase-return", purchaseReturn_model_1.PurchaseReturn, {
    create: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    delete: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
});
router.use(purchaseRoutes);
router.use(purchaseReturnRoutes);
exports.default = router;
