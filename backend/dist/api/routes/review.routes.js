"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const review_model_1 = require("../models/review.model");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const reviewRouter = (0, createModelRoute_1.default)("/review", review_model_1.Review, {
    create: [auth_middleware_1.isAuthenticated],
    update: [auth_middleware_1.isAuthenticated],
    delete: [auth_middleware_1.isAuthenticated]
});
exports.default = reviewRouter;
