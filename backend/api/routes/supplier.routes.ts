import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import { Supplier } from "../models/supplier.model";
import createModelRoutes from "../utilities/createModelRoute";
import { upload } from "../utilities/multer";
import { processFilesMiddleware } from "../utilities/fileHandler";
const router = createModelRoutes("/supplier", Supplier, {
  create: [isAuthenticated, isAdmin, upload.any(), processFilesMiddleware],
  update: [isAuthenticated, isAdmin, upload.any(), processFilesMiddleware],
  delete: [isAuthenticated, isAdmin],
});
export default router;
