import createModelRoutes from "../utilities/createModelRoute";
import { companyModel } from "../models/company.model";
import { isSuperAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import {upload} from "../utilities/multer";
import {processFilesMiddleware} from "../utilities/fileHandler";

const router = createModelRoutes("/company", companyModel, {
  create: [isAuthenticated, isSuperAdmin,upload.any(),processFilesMiddleware],
  update: [isAuthenticated, isSuperAdmin,upload.any(),processFilesMiddleware],
});
export default router;