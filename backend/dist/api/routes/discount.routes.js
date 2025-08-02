"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const validateRequest_middleware_1 = require("../middlewares/validateRequest.middleware");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const discountSchema_1 = require("../zod/discountSchema");
const discount_controller_1 = require("../controllers/discount.controller");
const router = express_1.default.Router();
// Admin routes for managing discount rules
router.post("/rules", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(discountSchema_1.discountValidation.createDiscountRule), discount_controller_1.createDiscountRule);
router.get("/rules", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(discountSchema_1.discountValidation.getDiscountRules), discount_controller_1.getDiscountRules);
router.get("/rules/:id", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(discountSchema_1.discountValidation.getDiscountRule), discount_controller_1.getDiscountRuleById);
router.put("/rules/:id", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(discountSchema_1.discountValidation.updateDiscountRule), discount_controller_1.updateDiscountRule);
router.delete("/rules/:id", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(discountSchema_1.discountValidation.deleteDiscountRule), discount_controller_1.deleteDiscountRule);
// Toggle discount rule active status
router.patch("/rules/:id/toggle", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, discount_controller_1.toggleDiscountRuleStatus);
// Discount calculation and application routes
router.post("/calculate", auth_middleware_1.isAuthenticated, (0, validateRequest_middleware_1.validateRequest)(discountSchema_1.discountValidation.calculateDiscount), discount_controller_1.calculateDiscount);
router.post("/apply", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(discountSchema_1.discountValidation.applyDiscount), discount_controller_1.applyDiscount);
// Order discount information routes
router.get("/orders/:orderId", auth_middleware_1.isAuthenticated, discount_controller_1.getOrderDiscounts);
// Statistics route for admin dashboard
router.get("/stats", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, discount_controller_1.getDiscountStats);
exports.default = router;
