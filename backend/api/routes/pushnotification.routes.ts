import { Router } from "express";
import createControllerRoutes from "../utilities/createControllerRoute";
import {
    bulkNotification,
    pushNotificationController,
    sendNotificationToAdmin
} from "../controllers/pushNotification.controller";
import { isAuthenticated } from "../middlewares/auth.middleware";

const router = Router();

const mainRouter = createControllerRoutes(
  "/push-notification",
  pushNotificationController,
  {
    getAll: [isAuthenticated],
    getById: [isAuthenticated],
    create: [isAuthenticated],
    update: [isAuthenticated],
  }
);

router.delete("/push-notification", isAuthenticated, pushNotificationController.delete);
router.post("/admin-notification", isAuthenticated, sendNotificationToAdmin);
router.post(
  "/push-notification/bulk",
  isAuthenticated,
  bulkNotification
);
router.use(mainRouter);
export default router;
