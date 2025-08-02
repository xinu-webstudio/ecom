"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const validateRequest_middleware_1 = require("../middlewares/validateRequest.middleware");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const pointTransactionSchema_1 = require("../zod/pointTransactionSchema");
const pointTransaction_controller_1 = require("../controllers/pointTransaction.controller");
const router = express_1.default.Router();
// User routes - accessible by authenticated users for their own data
// GET /point-transactions/history/:userId? - Get user's point transaction history
router.get("/point-transactions/history/:userId?", auth_middleware_1.isAuthenticated, (0, validateRequest_middleware_1.validateRequest)(pointTransactionSchema_1.pointTransactionValidation.getUserHistory), pointTransaction_controller_1.getUserPointHistory);
// GET /point-transactions/summary/:userId? - Get user's point transaction summary
router.get("/point-transactions/summary/:userId?", auth_middleware_1.isAuthenticated, (0, validateRequest_middleware_1.validateRequest)(pointTransactionSchema_1.pointTransactionValidation.getUserSummary), pointTransaction_controller_1.getUserPointSummary);
// GET /point-transactions/balance/:userId? - Get user's current points balance
router.get("/point-transactions/balance/:userId?", auth_middleware_1.isAuthenticated, (0, validateRequest_middleware_1.validateRequest)(pointTransactionSchema_1.pointTransactionValidation.getUserBalance), pointTransaction_controller_1.getUserPointsBalance);
// User/Admin routes - users can redeem their own points, admins can redeem for any user
// POST /point-transactions/redeem - Redeem loyalty points
router.post("/point-transactions/redeem", auth_middleware_1.isAuthenticated, (0, validateRequest_middleware_1.validateRequest)(pointTransactionSchema_1.pointTransactionValidation.redeemLoyaltyPoints), pointTransaction_controller_1.redeemLoyaltyPoints);
// Admin-only routes - for managing user points
// POST /point-transactions/award-referral - Award referral points (Admin only)
router.post("/point-transactions/award-referral", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(pointTransactionSchema_1.pointTransactionValidation.awardReferralPoints), pointTransaction_controller_1.awardReferralPoints);
// POST /point-transactions/adjust - Manually adjust user points (Admin only)
router.post("/point-transactions/adjust", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(pointTransactionSchema_1.pointTransactionValidation.adjustUserPoints), pointTransaction_controller_1.adjustUserPoints);
// POST /point-transactions/award - Manually award loyalty points (Admin only)
router.post("/point-transactions/award", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)(pointTransactionSchema_1.pointTransactionValidation.awardLoyaltyPoints), pointTransaction_controller_1.awardLoyaltyPoints);
exports.default = router;
