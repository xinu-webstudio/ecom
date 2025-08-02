"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const validateRequest_middleware_1 = require("../middlewares/validateRequest.middleware");
const userSchema_1 = require("../zod/userSchema");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const multer_1 = require("../utilities/multer");
const fileHandler_1 = require("../utilities/fileHandler");
const router = express_1.default.Router();
router.post("/signup", multer_1.upload.any(), (0, validateRequest_middleware_1.validateRequest)({ body: userSchema_1.userValidation.signup }), fileHandler_1.processNestedFiles, user_controller_1.signup);
router.post("/login", user_controller_1.login);
router.post("/reset-password", auth_middleware_1.isAuthenticated, (0, validateRequest_middleware_1.validateRequest)({
    body: userSchema_1.userValidation.passwordReset.body,
}), user_controller_1.resetPassword);
router.post("/verifyOTP/:token", (0, validateRequest_middleware_1.validateRequest)({
    params: userSchema_1.userValidation.passwordReset.params,
}), user_controller_1.verifyOTP);
router.patch("/profile/update", auth_middleware_1.isAuthenticated, multer_1.upload.any(), 
// validateRequest({ body: userValidation.updateProfile }),
fileHandler_1.processNestedFiles, user_controller_1.updateProfile);
router.post("/forgot-password", (0, validateRequest_middleware_1.validateRequest)({
    body: userSchema_1.userValidation.passwordResetRequest,
}), user_controller_1.forgotPassword);
router.post("/change-password", auth_middleware_1.isAuthenticated, user_controller_1.changePassword);
router.post("/verify-email", (0, validateRequest_middleware_1.validateRequest)({
    body: userSchema_1.userValidation.verifyEmail,
}), user_controller_1.verifyEmail);
router.post("/verify-reset-email", (0, validateRequest_middleware_1.validateRequest)({
    body: userSchema_1.userValidation.verifyResetEmail,
}), user_controller_1.verifyResetEmail);
router.patch('/user/:id', auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, (0, validateRequest_middleware_1.validateRequest)({ body: userSchema_1.userValidation.adminUpdateUser }), user_controller_1.updateProfileById);
router.delete("/profile/delete/:id", user_controller_1.requestDeleteUser);
router.delete("/profile/:id", user_controller_1.deleteUser);
exports.default = router;
