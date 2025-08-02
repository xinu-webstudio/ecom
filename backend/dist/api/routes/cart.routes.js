"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const cart_model_1 = __importDefault(require("../models/cart.model"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, createModelRoute_1.default)("/cart", cart_model_1.default, {
    create: [auth_middleware_1.isAuthenticated],
    update: [auth_middleware_1.isAuthenticated],
    delete: [auth_middleware_1.isAuthenticated]
});
exports.default = router;
