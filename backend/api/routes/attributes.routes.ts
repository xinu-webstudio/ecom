import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import createModelRoutes from "../utilities/createModelRoute";
import {
  BrandModel,
  DiscountBrandModel,
  DiscountCategoryModel,
  DiscountIndividualModel,
  VoucherModel,
} from "../models/attribute.model";
import { Router } from "express";
import { upload } from "../utilities/multer";
let routeName = "/attributes";
const middlewares = {
  create: [isAuthenticated, upload.any(), isAdmin],
  update: [isAuthenticated, isAdmin],
  delete: [isAuthenticated, isAdmin],
};
const brandRouter = createModelRoutes(
  `${routeName}/brand`,
  BrandModel,
  middlewares,
);
const voucherRouter = createModelRoutes(
  `${routeName}/voucher`,
  VoucherModel,
  middlewares,
);
routeName = "/discounts";

const discountBrandRouter = createModelRoutes(
  `${routeName}/brand`,
  DiscountBrandModel,
  middlewares,
);
const discountCategoryRouter = createModelRoutes(
  `${routeName}/category`,
  DiscountCategoryModel,
  middlewares,
);
const discountIndividualRouter = createModelRoutes(
  `${routeName}/individual`,
  DiscountIndividualModel,
  middlewares,
);
const router = Router();
router.use(brandRouter);
router.use(voucherRouter);
router.use(discountBrandRouter);
router.use(discountCategoryRouter);
router.use(discountIndividualRouter);
export default router;
