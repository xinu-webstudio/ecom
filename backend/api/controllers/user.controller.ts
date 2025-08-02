import { Request, Response } from "express";
import { User } from "../models/user.model";
import { imageLogger } from "../../utils/logger";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { generateVerificationCode } from "../utilities/generateVerificationCode";
import { CustomRequest } from "../types/custom";
import admin from "../../config/firebaseAdmin";

import { generateToken } from "../utilities/generateToken";
import { formatResponse } from "../utilities/formatRes";
import {
  sendDriverRegistrationEmail,
  sendVerificationEmail,
  sendVerificationEmailVerification,
} from "../../config/mailer";
import constants from "../constants";
import generateReferralCode from "../utilities/generateReferralCode";
import { isArray } from "lodash";
import { PushNotification } from "../models/pushNotification.model";
import { DriverVerifyHelper } from "./DriverVerifyHelper";

export const signup = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    let isVerified = true;
    let isActive = true;
    const email = data.email;
    const image = data.image;
    const license = data.license;
    if (isArray(image)) {
      data.image = image[0];
    }
    if (isArray(license)) {
      data.license = license[0];
    }
    let user = await User.findOne({ email });
    if (user) {
      formatResponse(res, 400, false, "User already exist with this email");
      return;
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const verificationToken = generateVerificationCode();
    //* Has to be activated by admin for new driver logged from mobile

    if (
      (typeof data?.isNewDriver === "string" && data.isNewDriver) ||
      (typeof data?.isNewDriver === "boolean" && data.isNewDriver)
    ) {
      isVerified = false;
      isActive = false;
    }
    if (data.role != constants.USERROLE.DRIVER) {
      isVerified = false;
      await sendVerificationEmailVerification(data.email, verificationToken);
    }
    const genCode = generateReferralCode();
    let referredUser, referredBy;
    if (data.referralCode) {
      const referralCode = data.referralCode;
      referredUser = await User.findOne({ referralCode });
      if (!referredUser) {
        formatResponse(res, 400, false, "Referral code not found.");
        return;
      }
    }

    if (referredUser) {
      referredBy = referredUser._id;
    }
    user = await User.create({
      ...data,
      role: data.role ? data.role : "customer",
      isVerified,
      isActive,
      password: hashedPassword,
      referralCode: genCode,
      verificationToken,
      referredBy: referredBy,
      verificationTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000,
    });
    const token = generateToken(res, user);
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
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      formatResponse(res, 400, false, "Incorrect email or password");
      return;
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      formatResponse(res, 400, false, "Incorrect email or password");
      return;
    }
    const token = generateToken(res, user);
    user.lastLogin = new Date();
    await user.save();

    const userWithoutPassword = await User.findOne({ email }).select(
      "-password"
    );
    formatResponse(res, 200, true, "User Login successfully", {
      user: userWithoutPassword,
      token: token,
    });
  } catch (error) {
    console.log(error);
    formatResponse(res, 500, false, "Internal server error");
    return;
  }
};
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { verificationToken } = req.body;

    const user = await User.findOne({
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
    await user.save();

    //NOTE: Add code to Send welcome email
    formatResponse(res, 200, true, "Email verified successfully", user);
    return;
  } catch (error) {
    console.log(error);
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      formatResponse(res, 400, false, "Email is required");
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      formatResponse(res, 400, false, "User not found");
      return;
    }

    // Generate verification code for email verification
    const verificationToken = generateVerificationCode();
    const resetToken = crypto.randomBytes(40).toString("hex");

    // Set both tokens with expiry
    user.verificationToken = verificationToken;
    user.verificationTokenExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    ); // 24 hours
    user.resetPasswordToken = resetToken;
    user.resetPasswordTokenExpiresAt = new Date(
      Date.now() + 48 * 60 * 60 * 1000
    ); // 48 hours
    user.isResetEmailVerified = false;
    await user.save();

    // TODO: Send email with verification token
    await sendVerificationEmail(email, verificationToken);
    // Email should contain verificationToken and mention this is for password reset
    formatResponse(res, 200, true, "Email sent successfully");
    return;
  } catch (error) {
    console.error(error);
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};

export const verifyResetEmail = async (req: Request, res: Response) => {
  try {
    const { verificationToken } = req.body;

    const user = await User.findOne({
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
    await user.save();

    // Return the reset token to be used in the password reset form
    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now reset your password.",
      resetToken: user.resetPasswordToken,
    });
  } catch (error) {
    console.error(error);
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};

export const verifyOTP = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const user = await User.findOne({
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
    const jwtToken = generateToken(res, user);
    return res.status(200).json({
      success: true,
      message: "Token Verified successfully.",
      data: jwtToken,
    });
  } catch (error) {
    console.error(error);
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { newPassword } = req.body;
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const user = await User.findByIdAndUpdate(req.id, {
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
  } catch (error) {
    console.error(error);
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};

export const updateProfile = async (req: CustomRequest, res: Response) => {
  try {
    const userId = req.id;
    const updatedData: any = req.body;
    delete updatedData?.email;
    delete updatedData?.password;
    // Prevent regular users from updating cash fields
    delete updatedData?.cashCollected;
    delete updatedData?.cashHandover;
    const image = req.body.image;
    const license = req.body.license;
    if (isArray(image)) {
      updatedData.image = image[0];
    }
    if (isArray(license)) {
      updatedData.license = license[0];
    }
    const existingUser = (await User.findById(userId)) as any;
    if (!existingUser) {
      formatResponse(res, 404, false, "User not found.");
      return;
    }

    if (updatedData?.vehicle) {
      if (existingUser?.vehicle) {
        // Convert Mongoose subdocument to a plain object
        const existingVehicle = existingUser.vehicle.toObject();
        // Merge existing and updated vehicle data
        updatedData.vehicle = {
          ...existingVehicle,
          ...updatedData.vehicle,
          // images: [...existingVehicle.images, ...(updatedData.vehicle.images || [])]
        };
      }
    }
    if (updatedData?.collectedCoupon) {
    }
    const user = await User.findByIdAndUpdate(userId, updatedData, {
      new: true,
    }).select("-password");

    return res.status(200).json({
      success: true,
      user,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error(error);
    imageLogger.logError(error as Error, "updateProfile");
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};
export const changePassword = async (req: CustomRequest, res: Response) => {
  try {
    const id = req.id;
    const { oldPassword, newPassword } = req.body;

    // Validate that newPassword is provided
    if (!newPassword) {
      formatResponse(res, 400, false, "New password is required.");
      return;
    }

    const user = await User.findById(id).select("+password");
    if (!user) {
      formatResponse(res, 404, false, "User not found.");
      return;
    }

    // Check if user has an existing password (regular user) or not (Google OAuth user)
    const hasExistingPassword = user.password && user.password.length > 0;

    if (hasExistingPassword) {
      // For users with existing passwords, validate old password
      if (!oldPassword) {
        formatResponse(
          res,
          400,
          false,
          "Current password is required to change password."
        );
        return;
      }

      // Compare the old password with the stored password
      const isMatched = await bcrypt.compare(oldPassword, user.password);
      if (!isMatched) {
        formatResponse(res, 400, false, "Current password does not match.");
        return;
      }
    }
    // For Google OAuth users (no existing password), skip old password validation

    // Hash the new password and save it
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    // Send a success response
    formatResponse(res, 200, true, "Password changed successfully.");
  } catch (error) {
    console.error("Error changing password:", error);
    formatResponse(res, 500, false, "Internal server error.", error);
  }
};
export const deleteUser = async (req: Request, res: Response) => {
  const id = req.params.id;
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    formatResponse(res, 404, false, "User not found.");
    return;
  }
  formatResponse(res, 200, true, "User deleted successfully.");
  return;
};
export const requestDeleteUser = async (req: Request, res: Response) => {
  const id = req.params.id;

  // delete user 15 days from now
  const deleteAt = new Date();
  deleteAt.setDate(deleteAt.getDate() + 15);

  const user = await User.findByIdAndUpdate(id, { deleteAt }, { new: true });

  if (!user) {
    return formatResponse(res, 404, false, "User not found.");
  }

  return formatResponse(res, 200, true, "User deletion scheduled.", { user });
};
export const updateProfileById = async (req: CustomRequest, res: Response) => {
  try {
    const userId = req.params.id;
    const updatedData: any = req.body;
    delete updatedData?.email;
    delete updatedData?.password;
    const image = req.body.image;
    const license = req.body.license;
    if (isArray(image)) {
      updatedData.image = image[0];
    }
    if (isArray(license)) {
      updatedData.license = license[0];
    }
    const existingUser = (await User.findById(userId)) as any;
    if (!existingUser) {
      formatResponse(res, 404, false, "User not found.");
      return;
    }

    if (updatedData?.vehicle) {
      if (existingUser?.vehicle) {
        // Convert Mongoose subdocument to a plain object
        const existingVehicle = existingUser.vehicle.toObject();
        // Merge existing and updated vehicle data
        updatedData.vehicle = {
          ...existingVehicle,
          ...updatedData.vehicle,
          // images: [...existingVehicle.images, ...(updatedData.vehicle.images || [])]
        };
      }
    }

    const adminData = await User.findOne({ role: "admin" });

    const { acceptNotificationData, rejectedNotificationData } =
      DriverVerifyHelper({ FCMToken: existingUser?.FCMToken });

    if (updatedData?.isVerified) {
      try {
        sendDriverRegistrationEmail(
          { name: existingUser?.name, email: existingUser?.email },
          "accepted"
        );

        await admin?.messaging?.().send(acceptNotificationData);
        await PushNotification.create({
          ...acceptNotificationData,
          createdBy: adminData?._id,
          title: acceptNotificationData.notification?.title,
          type: acceptNotificationData.data.type,
          body: {
            userId: existingUser?._id,
          },
        });
      } catch (error) {}
    }
    if (updatedData?.isVerified == false) {
      await sendDriverRegistrationEmail(
        { name: existingUser?.name, email: existingUser?.email },
        "rejected",
        existingUser?.driverRejectedMessage
      );

      try {
        await admin?.messaging?.().send(rejectedNotificationData);
        await PushNotification.create({
          ...rejectedNotificationData,
          createdBy: adminData?._id,
          title: rejectedNotificationData.notification?.title,
          type: rejectedNotificationData.data.type,
          body: {
            userId: existingUser?._id,
          },
        });
      } catch (error) {}

      await User.findByIdAndDelete(existingUser?._id);

      res.status(200).json({
        success: true,
        message: "Profile deleted successfully",
      });

      return;
    }
    if (updatedData?.collectedCoupon) {
    }
    const user = await User.findByIdAndUpdate(userId, updatedData, {
      new: true,
    }).select("-password");

    return res.status(200).json({
      success: true,
      user,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error(error);
    imageLogger.logError(error as Error, "updateProfile");
    formatResponse(res, 500, false, "Internal server error", error);
    return;
  }
};
