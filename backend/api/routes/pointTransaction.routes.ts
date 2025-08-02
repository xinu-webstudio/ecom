import express from "express";
import { validateRequest } from "../middlewares/validateRequest.middleware";
import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import { pointTransactionValidation } from "../zod/pointTransactionSchema";
import {
  getUserPointHistory,
  getUserPointSummary,
  awardReferralPoints,
  adjustUserPoints,
  awardLoyaltyPoints,
  redeemLoyaltyPoints,
  getUserPointsBalance
} from "../controllers/pointTransaction.controller";

const router = express.Router();

// User routes - accessible by authenticated users for their own data
// GET /point-transactions/history/:userId? - Get user's point transaction history
router.get(
  "/point-transactions/history/:userId?",
  isAuthenticated,
  validateRequest(pointTransactionValidation.getUserHistory),
  getUserPointHistory
);

// GET /point-transactions/summary/:userId? - Get user's point transaction summary
router.get(
  "/point-transactions/summary/:userId?",
  isAuthenticated,
  validateRequest(pointTransactionValidation.getUserSummary),
  getUserPointSummary
);

// GET /point-transactions/balance/:userId? - Get user's current points balance
router.get(
  "/point-transactions/balance/:userId?",
  isAuthenticated,
  validateRequest(pointTransactionValidation.getUserBalance),
  getUserPointsBalance
);

// User/Admin routes - users can redeem their own points, admins can redeem for any user
// POST /point-transactions/redeem - Redeem loyalty points
router.post(
  "/point-transactions/redeem",
  isAuthenticated,
  validateRequest(pointTransactionValidation.redeemLoyaltyPoints),
  redeemLoyaltyPoints
);

// Admin-only routes - for managing user points
// POST /point-transactions/award-referral - Award referral points (Admin only)
router.post(
  "/point-transactions/award-referral",
  isAuthenticated,
  isAdmin,
  validateRequest(pointTransactionValidation.awardReferralPoints),
  awardReferralPoints
);

// POST /point-transactions/adjust - Manually adjust user points (Admin only)
router.post(
  "/point-transactions/adjust",
  isAuthenticated,
  isAdmin,
  validateRequest(pointTransactionValidation.adjustUserPoints),
  adjustUserPoints
);

// POST /point-transactions/award - Manually award loyalty points (Admin only)
router.post(
  "/point-transactions/award",
  isAuthenticated,
  isAdmin,
  validateRequest(pointTransactionValidation.awardLoyaltyPoints),
  awardLoyaltyPoints
);

export default router;
