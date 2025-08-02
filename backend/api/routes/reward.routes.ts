import createModelRoutes from "../utilities/createModelRoute";
import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import {pointPerReferral, purchaseReward} from "../models/reward.model";
import express from "express";
const router = express.Router();
const pointPerReferralRouter = createModelRoutes("/reward/purchase", pointPerReferral, {
  create: [isAuthenticated, isAdmin],
  update: [isAuthenticated, isAdmin],
});
const purchaseRewardRouter = createModelRoutes("/reward/point",purchaseReward,{
  create: [isAuthenticated, isAdmin],
  update: [isAuthenticated, isAdmin],
})
router.use(pointPerReferralRouter);
router.use(purchaseRewardRouter);
export default router;
