import express from "express";
import { validateRequest } from "../middlewares/validateRequest.middleware";
import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import { discountValidation } from "../zod/discountSchema";
import {
  createDiscountRule,
  getDiscountRules,
  getDiscountRuleById,
  updateDiscountRule,
  deleteDiscountRule,
  toggleDiscountRuleStatus,
  calculateDiscount,
  applyDiscount,
  getOrderDiscounts,
  getDiscountStats,
} from "../controllers/discount.controller";

const router = express.Router();

// Admin routes for managing discount rules
router.post(
  "/rules",
  isAuthenticated,
  isAdmin,
  validateRequest(discountValidation.createDiscountRule),
  createDiscountRule
);

router.get(
  "/rules",
  isAuthenticated,
  isAdmin,
  validateRequest(discountValidation.getDiscountRules),
  getDiscountRules
);


router.get(
  "/rules/:id",
  isAuthenticated,
  isAdmin,
  validateRequest(discountValidation.getDiscountRule),
  getDiscountRuleById
);

router.put(
  "/rules/:id",
  isAuthenticated,
  isAdmin,
  validateRequest(discountValidation.updateDiscountRule),
  updateDiscountRule
);

router.delete(
  "/rules/:id",
  isAuthenticated,
  isAdmin,
  validateRequest(discountValidation.deleteDiscountRule),
  deleteDiscountRule
);

// Toggle discount rule active status
router.patch(
  "/rules/:id/toggle",
  isAuthenticated,
  isAdmin,
  toggleDiscountRuleStatus
);

// Discount calculation and application routes
router.post(
  "/calculate",
  isAuthenticated,
  validateRequest(discountValidation.calculateDiscount),
  calculateDiscount
);

router.post(
  "/apply",
  isAuthenticated,
  isAdmin,
  validateRequest(discountValidation.applyDiscount),
  applyDiscount
);

// Order discount information routes
router.get(
  "/orders/:orderId",
  isAuthenticated,
  getOrderDiscounts
);

// Statistics route for admin dashboard
router.get(
  "/stats",
  isAuthenticated,
  isAdmin,
  getDiscountStats
);

export default router;
