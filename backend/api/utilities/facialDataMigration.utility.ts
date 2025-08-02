import { User } from '../models/user.model';
import { DeviceInfoModel } from '../../database/schemas/deviceInfo.schema';
import { logger } from '../../utils/logger';
import mongoose from 'mongoose';

/**
 * Migration utility to move facial recognition data from FacialProfile to User model
 * and integrate device information
 */

export interface LegacyFacialProfile {
  userId: string;
  faceDescriptors: number[][];
  securitySettings: {
    requireLiveness: boolean;
    confidenceThreshold: number;
    maxAttempts: number;
  };
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
}

/**
 * Migrate facial recognition data from old FacialProfile schema to User model
 */
export async function migrateFacialDataToUser(
  userId: string,
  legacyData: LegacyFacialProfile
): Promise<boolean> {
  try {
    const user = await User.findById(userId);
    if (!user) {
      logger.error(`User not found for migration: ${userId}`);
      return false;
    }

    // Migrate facial recognition data
    user.facialRecognition = {
      isEnrolled: legacyData.isActive,
      faceDescriptors: legacyData.faceDescriptors.map((desc) =>
        Array.from(desc)
      ), // Convert Float32Array to regular array
      enrollmentDate: legacyData.createdAt,
      lastAuthenticationDate: legacyData.lastLogin,
      authenticationCount: 0, // Will be updated from logs
      securitySettings: legacyData.securitySettings,
    };

    // Initialize device management arrays
    if (!user.devices) user.devices = [];
    if (!user.trustedDevices) user.trustedDevices = [];

    // Initialize security profile
    if (!user.securityProfile) {
      user.securityProfile = {
        twoFactorEnabled: false,
        deviceTrustRequired: false,
        allowNewDevices: true,
        maxDevices: 5,
        suspiciousActivityCount: 0,
      };
    }

    await user.save();
    logger.info(`Successfully migrated facial data for user: ${userId}`);
    return true;
  } catch (error) {
    logger.error(`Failed to migrate facial data for user ${userId}:`, error);
    return false;
  }
}

/**
 * Associate device with user and update device trust status
 */
export async function associateDeviceWithUser(
  userId: string,
  deviceFingerprint: string,
  isTrusted: boolean = false
): Promise<boolean> {
  try {
    const user = await User.findById(userId);
    const device = await DeviceInfoModel.findOne({ deviceFingerprint });

    if (!user || !device) {
      logger.error(`User or device not found: ${userId}, ${deviceFingerprint}`);
      return false;
    }

    // Associate device with user
    device.userId = user._id as any;
    await device.save();

    // Add device to user's device list
    const deviceObjectId = device._id as mongoose.Types.ObjectId;
    if (!user.devices.includes(deviceObjectId)) {
      user.devices.push(deviceObjectId);
    }

    // Add to trusted devices if specified
    if (isTrusted && !user.trustedDevices.includes(deviceObjectId)) {
      user.trustedDevices.push(deviceObjectId);
      device.isTrusted = true;
      await device.save();
    }

    // Set as primary device if it's the first device
    if (!user.primaryDevice && user.devices.length === 1) {
      user.primaryDevice = deviceObjectId;
    }

    await user.save();
    logger.info(`Associated device ${deviceFingerprint} with user ${userId}`);
    return true;
  } catch (error) {
    logger.error(`Failed to associate device with user:`, error);
    return false;
  }
}

/**
 * Update user's facial recognition statistics from authentication logs
 */
export async function updateFacialAuthStats(
  userId: string,
  successfulAuths: number,
  lastAuthDate?: Date
): Promise<boolean> {
  try {
    const user = await User.findById(userId);
    if (!user || !user.facialRecognition) {
      return false;
    }

    user.facialRecognition.authenticationCount = successfulAuths;
    if (lastAuthDate) {
      user.facialRecognition.lastAuthenticationDate = lastAuthDate;
    }

    await user.save();
    return true;
  } catch (error) {
    logger.error(
      `Failed to update facial auth stats for user ${userId}:`,
      error
    );
    return false;
  }
}

/**
 * Clean up user's device list by removing non-existent devices
 */
export async function cleanupUserDevices(userId: string): Promise<boolean> {
  try {
    const user = await User.findById(userId);
    if (!user) return false;

    // Check which devices still exist
    const existingDevices = await DeviceInfoModel.find({
      _id: { $in: user.devices },
    }).select('_id');

    const existingDeviceIds = existingDevices.map((d) =>
      (d._id as mongoose.Types.ObjectId).toString()
    );

    // Update user's device arrays
    user.devices = user.devices.filter((deviceId) =>
      existingDeviceIds.includes(deviceId.toString())
    );

    user.trustedDevices = user.trustedDevices.filter((deviceId) =>
      existingDeviceIds.includes(deviceId.toString())
    );

    // Clear primary device if it no longer exists
    if (
      user.primaryDevice &&
      !existingDeviceIds.includes(user.primaryDevice.toString())
    ) {
      user.primaryDevice = undefined;
    }

    await user.save();
    return true;
  } catch (error) {
    logger.error(`Failed to cleanup devices for user ${userId}:`, error);
    return false;
  }
}

/**
 * Get user's facial recognition and device summary
 */
export async function getUserSecuritySummary(userId: string): Promise<any> {
  try {
    const user = await User.findById(userId)
      .populate('devices')
      .populate('trustedDevices')
      .populate('primaryDevice');

    if (!user) return null;

    return {
      facialRecognition: {
        isEnrolled: user.facialRecognition?.isEnrolled || false,
        enrollmentDate: user.facialRecognition?.enrollmentDate,
        lastAuthenticationDate: user.facialRecognition?.lastAuthenticationDate,
        authenticationCount: user.facialRecognition?.authenticationCount || 0,
        securitySettings: user.facialRecognition?.securitySettings,
      },
      devices: {
        total: user.devices.length,
        trusted: user.trustedDevices.length,
        primaryDevice: user.primaryDevice,
        deviceList: user.devices,
      },
      securityProfile: user.securityProfile,
    };
  } catch (error) {
    logger.error(`Failed to get security summary for user ${userId}:`, error);
    return null;
  }
}

/**
 * Validate user's facial recognition setup
 */
export function validateFacialSetup(user: any): {
  isValid: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  if (!user.facialRecognition) {
    issues.push('Facial recognition not configured');
    return { isValid: false, issues };
  }

  if (!user.facialRecognition.isEnrolled) {
    issues.push('User not enrolled in facial recognition');
  }

  if (
    !user.facialRecognition.faceDescriptors ||
    user.facialRecognition.faceDescriptors.length === 0
  ) {
    issues.push('No face descriptors stored');
  }

  if (!user.facialRecognition.securitySettings) {
    issues.push('Security settings not configured');
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
}
