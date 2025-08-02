import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import { Category } from "../models/category.model";
import createModelRoutes from "../utilities/createModelRoute";
import { processNestedFiles } from "../utilities/fileHandler";
import { upload } from "../utilities/multer";

const router = createModelRoutes("/category", Category, {
  create: [
    isAuthenticated,
    isAdmin,
    upload.any(),
    processNestedFiles,
  ],
  update: [
    isAuthenticated,
    isAdmin,
    upload.any(),
    processNestedFiles,
  ],
});
export default router;
