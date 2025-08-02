import { Application, Router } from 'express';
// import * as glob from "glob";
// import path from "path";
// import { logger } from "../utils/logger";
import attributesRoutes from '../api/routes/attributes.routes';
import authRoutes from '../api/routes/auth.routes';
import categoryRoutes from '../api/routes/category.routes';
import orderRoutes from '../api/routes/order.routes';
import productRoutes from '../api/routes/product.routes';
import purchaseRoutes from '../api/routes/purchase.routes';
import rewardRoutes from '../api/routes/reward.routes';
import supplierRoutes from '../api/routes/supplier.routes';
import userRoutes from '../api/routes/user.routes';
import cartRoutes from '../api/routes/cart.routes';
import reviewRoutes from '../api/routes/review.routes';
import couponRoutes from '../api/routes/coupon.routes';
import expenseRouter from '../api/routes/expense.routes';
import deliveryConfig from '../api/routes/deliveryConfig.routes';
import pushnotificationRoutes from '../api/routes/pushnotification.routes';
import companyRoutes from '../api/routes/company.routes';
import banner from '../api/routes/banner.routes';
import discountRoutes from '../api/routes/discount.routes';
import subcategoryRoutes from '../api/routes/subcategory.routes';
import pointTransactionRoutes from '../api/routes/pointTransaction.routes';
import pointUsageConfigRoutes from '../api/routes/pointUsageConfig.routes';
import voiceRoutes from '../api/routes/voice.routes';
import facialRoutes from '../api/routes/facial.routes';
import faceRecognitionRoutes from '../api/routes/faceRecognition.routes';

export default (app: Application): void => {
  const mainRouter = Router();
  const version: string = '/api/v1/en';
  mainRouter.use(version, attributesRoutes);
  mainRouter.use(version, authRoutes);
  mainRouter.use(version, productRoutes);
  mainRouter.use(version, supplierRoutes);
  mainRouter.use(version, userRoutes);
  mainRouter.use(version, categoryRoutes);
  mainRouter.use(version, orderRoutes);
  mainRouter.use(version, purchaseRoutes);
  mainRouter.use(version, rewardRoutes);
  mainRouter.use(version, attributesRoutes);
  mainRouter.use(version, cartRoutes);
  mainRouter.use(version, reviewRoutes);
  mainRouter.use(version, couponRoutes);
  mainRouter.use(version, expenseRouter);
  mainRouter.use(version, deliveryConfig);
  mainRouter.use(version, pushnotificationRoutes);
  mainRouter.use(version, banner);

  // Free Voice and Facial Recognition Routes

  mainRouter.use(version + '/voice', voiceRoutes);
  mainRouter.use(version + '/facial', facialRoutes);
  mainRouter.use(version + '/face-recognition', faceRecognitionRoutes);
  mainRouter.use(version, companyRoutes);
  mainRouter.use(version, discountRoutes);
  mainRouter.use(version, subcategoryRoutes);
  mainRouter.use(version, pointTransactionRoutes);
  mainRouter.use(version, pointUsageConfigRoutes);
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
