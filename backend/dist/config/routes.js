"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
// import * as glob from "glob";
// import path from "path";
// import { logger } from "../utils/logger";
const attributes_routes_1 = __importDefault(require("../api/routes/attributes.routes"));
const auth_routes_1 = __importDefault(require("../api/routes/auth.routes"));
const category_routes_1 = __importDefault(require("../api/routes/category.routes"));
const order_routes_1 = __importDefault(require("../api/routes/order.routes"));
const product_routes_1 = __importDefault(require("../api/routes/product.routes"));
const purchase_routes_1 = __importDefault(require("../api/routes/purchase.routes"));
const reward_routes_1 = __importDefault(require("../api/routes/reward.routes"));
const supplier_routes_1 = __importDefault(require("../api/routes/supplier.routes"));
const user_routes_1 = __importDefault(require("../api/routes/user.routes"));
const cart_routes_1 = __importDefault(require("../api/routes/cart.routes"));
const review_routes_1 = __importDefault(require("../api/routes/review.routes"));
const coupon_routes_1 = __importDefault(require("../api/routes/coupon.routes"));
const expense_routes_1 = __importDefault(require("../api/routes/expense.routes"));
const deliveryConfig_routes_1 = __importDefault(require("../api/routes/deliveryConfig.routes"));
const pushnotification_routes_1 = __importDefault(require("../api/routes/pushnotification.routes"));
const company_routes_1 = __importDefault(require("../api/routes/company.routes"));
const banner_routes_1 = __importDefault(require("../api/routes/banner.routes"));
const discount_routes_1 = __importDefault(require("../api/routes/discount.routes"));
const subcategory_routes_1 = __importDefault(require("../api/routes/subcategory.routes"));
const pointTransaction_routes_1 = __importDefault(require("../api/routes/pointTransaction.routes"));
const pointUsageConfig_routes_1 = __importDefault(require("../api/routes/pointUsageConfig.routes"));
const voice_routes_1 = __importDefault(require("../api/routes/voice.routes"));
const facial_routes_1 = __importDefault(require("../api/routes/facial.routes"));
const faceRecognition_routes_1 = __importDefault(require("../api/routes/faceRecognition.routes"));
exports.default = (app) => {
    const mainRouter = (0, express_1.Router)();
    const version = '/api/v1/en';
    mainRouter.use(version, attributes_routes_1.default);
    mainRouter.use(version, auth_routes_1.default);
    mainRouter.use(version, product_routes_1.default);
    mainRouter.use(version, supplier_routes_1.default);
    mainRouter.use(version, user_routes_1.default);
    mainRouter.use(version, category_routes_1.default);
    mainRouter.use(version, order_routes_1.default);
    mainRouter.use(version, purchase_routes_1.default);
    mainRouter.use(version, reward_routes_1.default);
    mainRouter.use(version, attributes_routes_1.default);
    mainRouter.use(version, cart_routes_1.default);
    mainRouter.use(version, review_routes_1.default);
    mainRouter.use(version, coupon_routes_1.default);
    mainRouter.use(version, expense_routes_1.default);
    mainRouter.use(version, deliveryConfig_routes_1.default);
    mainRouter.use(version, pushnotification_routes_1.default);
    mainRouter.use(version, banner_routes_1.default);
    // Free Voice and Facial Recognition Routes
    mainRouter.use(version + '/voice', voice_routes_1.default);
    mainRouter.use(version + '/facial', facial_routes_1.default);
    mainRouter.use(version + '/face-recognition', faceRecognition_routes_1.default);
    mainRouter.use(version, company_routes_1.default);
    mainRouter.use(version, discount_routes_1.default);
    mainRouter.use(version, subcategory_routes_1.default);
    mainRouter.use(version, pointTransaction_routes_1.default);
    mainRouter.use(version, pointUsageConfig_routes_1.default);
    app.use(mainRouter);
    // const routePath: string = path.resolve(
    //   __dirname,
    //   `../api/**/*.routes.{ts,js}`
    // )
    // const mainRouter = Router();
    // //* Sync pattern matching for routes
    // glob.sync(routePath).forEach((file: string) => {
    //   try {
    //     const route = require(file).default;
    //     if (route && typeof route.stack === "object") {
    //       logger.info(`Loaded route from ${file}`);
    //       mainRouter.use(version, route);
    //     } else {
    //       logger.warn(`File ${file} does not export a Router`);
    //     }
    //   } catch (err: any) {
    //     logger.error(`Error loading route file ${file}: ${err.message}`);
    //   }
    // });
    // app.use(mainRouter);
    // logger.info("Routes are loading...");
};
