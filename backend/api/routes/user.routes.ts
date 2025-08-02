import express, { Request, Response, NextFunction } from "express";
import { validateRequest } from "../middlewares/validateRequest.middleware";
import { userValidation } from "../zod/userSchema";
import {
    forgotPassword,
    login,
    verifyResetEmail,
    resetPassword,
    signup,
    updateProfile,
    verifyEmail,
    verifyOTP,
    changePassword,
    deleteUser,
    requestDeleteUser, updateProfileById,
} from "../controllers/user.controller";
import {isAdmin, isAuthenticated} from "../middlewares/auth.middleware";
import { upload } from "../utilities/multer";
import {
  processNestedFiles,
} from "../utilities/fileHandler";

interface AuthRequest extends Request {
  id: string;
}

type AuthRequestHandler = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => Promise<any>;
const router = express.Router();

router.post(
  "/signup",
  upload.any(),
  validateRequest({ body: userValidation.signup }),
  processNestedFiles,
  signup,
);

router.post("/login", login);

router.post(
  "/reset-password",
  isAuthenticated,
  validateRequest({
    body: userValidation.passwordReset.body,
  }),
  resetPassword,
);
router.post(
  "/verifyOTP/:token",
  validateRequest({
    params: userValidation.passwordReset.params,
  }),
  verifyOTP,
);
router.patch(
  "/profile/update",
  isAuthenticated as AuthRequestHandler,
  upload.any(),
  // validateRequest({ body: userValidation.updateProfile }),
  processNestedFiles,
  updateProfile as AuthRequestHandler,
);
router.post(
  "/forgot-password",
  validateRequest({
    body: userValidation.passwordResetRequest,
  }),
  forgotPassword,
);
router.post("/change-password", isAuthenticated, changePassword);
router.post(
  "/verify-email",
  validateRequest({
    body: userValidation.verifyEmail,
  }),
  verifyEmail,
);
router.post(
  "/verify-reset-email",
  validateRequest({
    body: userValidation.verifyResetEmail,
  }),
  verifyResetEmail,
);
router.patch('/user/:id',isAuthenticated,isAdmin,validateRequest({ body: userValidation.adminUpdateUser }),updateProfileById)
router.delete("/profile/delete/:id", requestDeleteUser);
router.delete("/profile/:id", deleteUser);
export default router;
