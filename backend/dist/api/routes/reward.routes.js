"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const reward_model_1 = require("../models/reward.model");
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const pointPerReferralRouter = (0, createModelRoute_1.default)("/reward/purchase", reward_model_1.pointPerReferral, {
    create: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
});
const purchaseRewardRouter = (0, createModelRoute_1.default)("/reward/point", reward_model_1.purchaseReward, {
    create: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
    update: [auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin],
});
router.use(pointPerReferralRouter);
router.use(purchaseRewardRouter);
exports.default = router;
