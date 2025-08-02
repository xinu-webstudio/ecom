"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const express_1 = require("express");
const delivery_model_1 = require("../models/delivery.model");
const router = (0, express_1.Router)();
const baseRoute = '/deliveryConfig';
const flatRateRoutes = (0, createModelRoute_1.default)(`${baseRoute}/flatRate`, delivery_model_1.flatRate);
const distanceRateRoutes = (0, createModelRoute_1.default)(`${baseRoute}/distanceRate`, delivery_model_1.distanceRate);
const minimumThresholdRoutes = (0, createModelRoute_1.default)(`${baseRoute}/minThreshold`, delivery_model_1.minimumThreshold);
const freeDeliveryRoutes = (0, createModelRoute_1.default)(`${baseRoute}/deliveryRate`, delivery_model_1.freeDelivery);
router.use(flatRateRoutes);
router.use(distanceRateRoutes);
router.use(minimumThresholdRoutes);
router.use(freeDeliveryRoutes);
exports.default = router;
