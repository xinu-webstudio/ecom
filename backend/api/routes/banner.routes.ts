import createModelRoute from "../utilities/createModelRoute";
import BannerModel from "../models/banner.model";
import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import {upload} from "../utilities/multer";
import {processFilesMiddleware} from "../utilities/fileHandler";
const bannerRouter = createModelRoute("/banner", BannerModel, {
  create: [isAuthenticated, isAdmin,upload.any(),processFilesMiddleware],
  update: [isAuthenticated, isAdmin,upload.any(),processFilesMiddleware],
});
export default bannerRouter;
