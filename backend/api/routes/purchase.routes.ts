import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import { PurchaseModel } from "../models/purchase.model";
import createModelRoutes from "../utilities/createModelRoute";
import {Router} from "express";
import {PurchaseReturn} from "../models/purchaseReturn.model";
const router = Router();
const purchaseRoutes = createModelRoutes("/purchase", PurchaseModel, {
  create: [isAuthenticated, isAdmin],
  update: [isAuthenticated, isAdmin],
  delete: [isAuthenticated, isAdmin],
});
const purchaseReturnRoutes = createModelRoutes("/purchase-return", PurchaseReturn, {
  create: [isAuthenticated, isAdmin],
  update: [isAuthenticated, isAdmin],
  delete: [isAuthenticated, isAdmin],
})
router.use(purchaseRoutes);
router.use(purchaseReturnRoutes);
export default router;
