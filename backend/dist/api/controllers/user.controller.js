"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfileById = exports.requestDeleteUser = exports.deleteUser = exports.changePassword = exports.updateProfile = exports.resetPassword = exports.verifyOTP = exports.verifyResetEmail = exports.forgotPassword = exports.verifyEmail = exports.login = exports.signup = void 0;
const user_model_1 = require("../models/user.model");
const logger_1 = require("../../utils/logger");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const generateVerificationCode_1 = require("../utilities/generateVerificationCode");
const firebaseAdmin_1 = __importDefault(require("../../config/firebaseAdmin"));
const generateToken_1 = require("../utilities/generateToken");
const formatRes_1 = require("../utilities/formatRes");
const mailer_1 = require("../../config/mailer");
const constants_1 = __importDefault(require("../constants"));
const generateReferralCode_1 = __importDefault(require("../utilities/generateReferralCode"));
const lodash_1 = require("lodash");
const pushNotification_model_1 = require("../models/pushNotification.model");
const DriverVerifyHelper_1 = require("./DriverVerifyHelper");
const signup = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = req.body;
        let isVerified = true;
        let isActive = true;
        const email = data.email;
        const image = data.image;
        const license = data.license;
        if ((0, lodash_1.isArray)(image)) {
            data.image = image[0];
        }
        if ((0, lodash_1.isArray)(license)) {
            data.license = license[0];
        }
        let user = yield user_model_1.User.findOne({ email });
        if (user) {
            (0, formatRes_1.formatResponse)(res, 400, false, "User already exist with this email");
            return;
        }
        const hashedPassword = yield bcryptjs_1.default.hash(data.password, 10);
        const verificationToken = (0, generateVerificationCode_1.generateVerificationCode)();
        //* Has to be activated by admin for new driver logged from mobile
        if ((typeof (data === null || data === void 0 ? void 0 : data.isNewDriver) === "string" && data.isNewDriver) ||
            (typeof (data === null || data === void 0 ? void 0 : data.isNewDriver) === "boolean" && data.isNewDriver)) {
            isVerified = false;
            isActive = false;
        }
        if (data.role != constants_1.default.USERROLE.DRIVER) {
            isVerified = false;
            yield (0, mailer_1.sendVerificationEmailVerification)(data.email, verificationToken);
        }
        const genCode = (0, generateReferralCode_1.default)();
        let referredUser, referredBy;
        if (data.referralCode) {
            const referralCode = data.referralCode;
            referredUser = yield user_model_1.User.findOne({ referralCode });
            if (!referredUser) {
                (0, formatRes_1.formatResponse)(res, 400, false, "Referral code not found.");
                return;
            }
        }
        if (referredUser) {
            referredBy = referredUser._id;
        }
        user = yield user_model_1.User.create(Object.assign(Object.assign({}, data), { role: data.role ? data.role : "customer", isVerified,
            isActive, password: hashedPassword, referralCode: genCode, verificationToken, referredBy: referredBy, verificationTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000 }));
        const token = (0, generateToken_1.generateToken)(res, user);
        user.password = "";
        if (referredUser) {
            referredUser.referredUsers.push(user._id);
            referredUser.save();
        }
        return res.status(201).json({
            success: true,
            message: "Account created successfully",
            token,
            user: user,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Internal server error" });
    }
});
exports.signup = signup;
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const user = yield user_model_1.User.findOne({ email }).select("+password");
        if (!user) {
            (0, formatRes_1.formatResponse)(res, 400, false, "Incorrect email or password");
            return;
        }
        const isPasswordMatch = yield bcryptjs_1.default.compare(password, user.password);
        if (!isPasswordMatch) {
            (0, formatRes_1.formatResponse)(res, 400, false, "Incorrect email or password");
            return;
        }
        const token = (0, generateToken_1.generateToken)(res, user);
        user.lastLogin = new Date();
        yield user.save();
        const userWithoutPassword = yield user_model_1.User.findOne({ email }).select("-password");
        (0, formatRes_1.formatResponse)(res, 200, true, "User Login successfully", {
            user: userWithoutPassword,
            token: token,
        });
    }
    catch (error) {
        console.log(error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error");
        return;
    }
});
exports.login = login;
const verifyEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { verificationToken } = req.body;
        const user = yield user_model_1.User.findOne({
            verificationToken: verificationToken,
            verificationTokenExpiresAt: { $gt: Date.now() },
        }).select("-password");
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification token",
            });
        }
        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpiresAt = undefined;
        yield user.save();
        //NOTE: Add code to Send welcome email
        (0, formatRes_1.formatResponse)(res, 200, true, "Email verified successfully", user);
        return;
    }
    catch (error) {
        console.log(error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.verifyEmail = verifyEmail;
const forgotPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        if (!email) {
            (0, formatRes_1.formatResponse)(res, 400, false, "Email is required");
            return;
        }
        const user = yield user_model_1.User.findOne({ email });
        if (!user) {
            (0, formatRes_1.formatResponse)(res, 400, false, "User not found");
            return;
        }
        // Generate verification code for email verification
        const verificationToken = (0, generateVerificationCode_1.generateVerificationCode)();
        const resetToken = crypto_1.default.randomBytes(40).toString("hex");
        // Set both tokens with expiry
        user.verificationToken = verificationToken;
        user.verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        user.resetPasswordToken = resetToken;
        user.resetPasswordTokenExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours
        user.isResetEmailVerified = false;
        yield user.save();
        // TODO: Send email with verification token
        yield (0, mailer_1.sendVerificationEmail)(email, verificationToken);
        // Email should contain verificationToken and mention this is for password reset
        (0, formatRes_1.formatResponse)(res, 200, true, "Email sent successfully");
        return;
    }
    catch (error) {
        console.error(error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.forgotPassword = forgotPassword;
const verifyResetEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { verificationToken } = req.body;
        const user = yield user_model_1.User.findOne({
            verificationToken,
            verificationTokenExpiresAt: { $gt: Date.now() },
            resetPasswordToken: { $exists: true },
        });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification token",
            });
        }
        // Mark email as verified for password reset
        user.isResetEmailVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpiresAt = undefined;
        yield user.save();
        // Return the reset token to be used in the password reset form
        return res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now reset your password.",
            resetToken: user.resetPasswordToken,
        });
    }
    catch (error) {
        console.error(error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.verifyResetEmail = verifyResetEmail;
const verifyOTP = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { token } = req.params;
        const user = yield user_model_1.User.findOne({
            verificationToken: token,
            verificationTokenExpiresAt: { $gt: Date.now() },
        });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token, or email not verified",
            });
        }
        user.verificationToken = undefined;
        const jwtToken = (0, generateToken_1.generateToken)(res, user);
        return res.status(200).json({
            success: true,
            message: "Token Verified successfully.",
            data: jwtToken,
        });
    }
    catch (error) {
        console.error(error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.verifyOTP = verifyOTP;
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { newPassword } = req.body;
        const hashedPassword = yield bcryptjs_1.default.hash(newPassword, 10);
        const user = yield user_model_1.User.findByIdAndUpdate(req.id, {
            password: hashedPassword,
        });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token, or email not verified",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Password reset successfully.",
        });
    }
    catch (error) {
        console.error(error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.resetPassword = resetPassword;
const updateProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.id;
        const updatedData = req.body;
        updatedData === null || updatedData === void 0 ? true : delete updatedData.email;
        updatedData === null || updatedData === void 0 ? true : delete updatedData.password;
        // Prevent regular users from updating cash fields
        updatedData === null || updatedData === void 0 ? true : delete updatedData.cashCollected;
        updatedData === null || updatedData === void 0 ? true : delete updatedData.cashHandover;
        const image = req.body.image;
        const license = req.body.license;
        if ((0, lodash_1.isArray)(image)) {
            updatedData.image = image[0];
        }
        if ((0, lodash_1.isArray)(license)) {
            updatedData.license = license[0];
        }
        const existingUser = (yield user_model_1.User.findById(userId));
        if (!existingUser) {
            (0, formatRes_1.formatResponse)(res, 404, false, "User not found.");
            return;
        }
        if (updatedData === null || updatedData === void 0 ? void 0 : updatedData.vehicle) {
            if (existingUser === null || existingUser === void 0 ? void 0 : existingUser.vehicle) {
                // Convert Mongoose subdocument to a plain object
                const existingVehicle = existingUser.vehicle.toObject();
                // Merge existing and updated vehicle data
                updatedData.vehicle = Object.assign(Object.assign({}, existingVehicle), updatedData.vehicle);
            }
        }
        if (updatedData === null || updatedData === void 0 ? void 0 : updatedData.collectedCoupon) {
        }
        const user = yield user_model_1.User.findByIdAndUpdate(userId, updatedData, {
            new: true,
        }).select("-password");
        return res.status(200).json({
            success: true,
            user,
            message: "Profile updated successfully",
        });
    }
    catch (error) {
        console.error(error);
        logger_1.imageLogger.logError(error, "updateProfile");
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.updateProfile = updateProfile;
const changePassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const id = req.id;
        const { oldPassword, newPassword } = req.body;
        // Validate that newPassword is provided
        if (!newPassword) {
            (0, formatRes_1.formatResponse)(res, 400, false, "New password is required.");
            return;
        }
        const user = yield user_model_1.User.findById(id).select("+password");
        if (!user) {
            (0, formatRes_1.formatResponse)(res, 404, false, "User not found.");
            return;
        }
        // Check if user has an existing password (regular user) or not (Google OAuth user)
        const hasExistingPassword = user.password && user.password.length > 0;
        if (hasExistingPassword) {
            // For users with existing passwords, validate old password
            if (!oldPassword) {
                (0, formatRes_1.formatResponse)(res, 400, false, "Current password is required to change password.");
                return;
            }
            // Compare the old password with the stored password
            const isMatched = yield bcryptjs_1.default.compare(oldPassword, user.password);
            if (!isMatched) {
                (0, formatRes_1.formatResponse)(res, 400, false, "Current password does not match.");
                return;
            }
        }
        // For Google OAuth users (no existing password), skip old password validation
        // Hash the new password and save it
        user.password = yield bcryptjs_1.default.hash(newPassword, 10);
        yield user.save();
        // Send a success response
        (0, formatRes_1.formatResponse)(res, 200, true, "Password changed successfully.");
    }
    catch (error) {
        console.error("Error changing password:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error.", error);
    }
});
exports.changePassword = changePassword;
const deleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = req.params.id;
    const user = yield user_model_1.User.findByIdAndDelete(id);
    if (!user) {
        (0, formatRes_1.formatResponse)(res, 404, false, "User not found.");
        return;
    }
    (0, formatRes_1.formatResponse)(res, 200, true, "User deleted successfully.");
    return;
});
exports.deleteUser = deleteUser;
const requestDeleteUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const id = req.params.id;
    // delete user 15 days from now
    const deleteAt = new Date();
    deleteAt.setDate(deleteAt.getDate() + 15);
    const user = yield user_model_1.User.findByIdAndUpdate(id, { deleteAt }, { new: true });
    if (!user) {
        return (0, formatRes_1.formatResponse)(res, 404, false, "User not found.");
    }
    return (0, formatRes_1.formatResponse)(res, 200, true, "User deletion scheduled.", { user });
});
exports.requestDeleteUser = requestDeleteUser;
const updateProfileById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const userId = req.params.id;
        const updatedData = req.body;
        updatedData === null || updatedData === void 0 ? true : delete updatedData.email;
        updatedData === null || updatedData === void 0 ? true : delete updatedData.password;
        const image = req.body.image;
        const license = req.body.license;
        if ((0, lodash_1.isArray)(image)) {
            updatedData.image = image[0];
        }
        if ((0, lodash_1.isArray)(license)) {
            updatedData.license = license[0];
        }
        const existingUser = (yield user_model_1.User.findById(userId));
        if (!existingUser) {
            (0, formatRes_1.formatResponse)(res, 404, false, "User not found.");
            return;
        }
        if (updatedData === null || updatedData === void 0 ? void 0 : updatedData.vehicle) {
            if (existingUser === null || existingUser === void 0 ? void 0 : existingUser.vehicle) {
                // Convert Mongoose subdocument to a plain object
                const existingVehicle = existingUser.vehicle.toObject();
                // Merge existing and updated vehicle data
                updatedData.vehicle = Object.assign(Object.assign({}, existingVehicle), updatedData.vehicle);
            }
        }
        const adminData = yield user_model_1.User.findOne({ role: "admin" });
        const { acceptNotificationData, rejectedNotificationData } = (0, DriverVerifyHelper_1.DriverVerifyHelper)({ FCMToken: existingUser === null || existingUser === void 0 ? void 0 : existingUser.FCMToken });
        if (updatedData === null || updatedData === void 0 ? void 0 : updatedData.isVerified) {
            try {
                (0, mailer_1.sendDriverRegistrationEmail)({ name: existingUser === null || existingUser === void 0 ? void 0 : existingUser.name, email: existingUser === null || existingUser === void 0 ? void 0 : existingUser.email }, "accepted");
                yield ((_a = firebaseAdmin_1.default === null || firebaseAdmin_1.default === void 0 ? void 0 : firebaseAdmin_1.default.messaging) === null || _a === void 0 ? void 0 : _a.call(firebaseAdmin_1.default).send(acceptNotificationData));
                yield pushNotification_model_1.PushNotification.create(Object.assign(Object.assign({}, acceptNotificationData), { createdBy: adminData === null || adminData === void 0 ? void 0 : adminData._id, title: (_b = acceptNotificationData.notification) === null || _b === void 0 ? void 0 : _b.title, type: acceptNotificationData.data.type, body: {
                        userId: existingUser === null || existingUser === void 0 ? void 0 : existingUser._id,
                    } }));
            }
            catch (error) { }
        }
        if ((updatedData === null || updatedData === void 0 ? void 0 : updatedData.isVerified) == false) {
            yield (0, mailer_1.sendDriverRegistrationEmail)({ name: existingUser === null || existingUser === void 0 ? void 0 : existingUser.name, email: existingUser === null || existingUser === void 0 ? void 0 : existingUser.email }, "rejected", existingUser === null || existingUser === void 0 ? void 0 : existingUser.driverRejectedMessage);
            try {
                yield ((_c = firebaseAdmin_1.default === null || firebaseAdmin_1.default === void 0 ? void 0 : firebaseAdmin_1.default.messaging) === null || _c === void 0 ? void 0 : _c.call(firebaseAdmin_1.default).send(rejectedNotificationData));
                yield pushNotification_model_1.PushNotification.create(Object.assign(Object.assign({}, rejectedNotificationData), { createdBy: adminData === null || adminData === void 0 ? void 0 : adminData._id, title: (_d = rejectedNotificationData.notification) === null || _d === void 0 ? void 0 : _d.title, type: rejectedNotificationData.data.type, body: {
                        userId: existingUser === null || existingUser === void 0 ? void 0 : existingUser._id,
                    } }));
            }
            catch (error) { }
            yield user_model_1.User.findByIdAndDelete(existingUser === null || existingUser === void 0 ? void 0 : existingUser._id);
            res.status(200).json({
                success: true,
                message: "Profile deleted successfully",
            });
            return;
        }
        if (updatedData === null || updatedData === void 0 ? void 0 : updatedData.collectedCoupon) {
        }
        const user = yield user_model_1.User.findByIdAndUpdate(userId, updatedData, {
            new: true,
        }).select("-password");
        return res.status(200).json({
            success: true,
            user,
            message: "Profile updated successfully",
        });
    }
    catch (error) {
        console.error(error);
        logger_1.imageLogger.logError(error, "updateProfile");
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.updateProfileById = updateProfileById;
