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
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrateFacialDataToUser = migrateFacialDataToUser;
exports.associateDeviceWithUser = associateDeviceWithUser;
exports.updateFacialAuthStats = updateFacialAuthStats;
exports.cleanupUserDevices = cleanupUserDevices;
exports.getUserSecuritySummary = getUserSecuritySummary;
exports.validateFacialSetup = validateFacialSetup;
const user_model_1 = require("../models/user.model");
const deviceInfo_schema_1 = require("../../database/schemas/deviceInfo.schema");
const logger_1 = require("../../utils/logger");
/**
 * Migrate facial recognition data from old FacialProfile schema to User model
 */
function migrateFacialDataToUser(userId, legacyData) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const user = yield user_model_1.User.findById(userId);
            if (!user) {
                logger_1.logger.error(`User not found for migration: ${userId}`);
                return false;
            }
            // Migrate facial recognition data
            user.facialRecognition = {
                isEnrolled: legacyData.isActive,
                faceDescriptors: legacyData.faceDescriptors.map((desc) => Array.from(desc)), // Convert Float32Array to regular array
                enrollmentDate: legacyData.createdAt,
                lastAuthenticationDate: legacyData.lastLogin,
                authenticationCount: 0, // Will be updated from logs
                securitySettings: legacyData.securitySettings,
            };
            // Initialize device management arrays
            if (!user.devices)
                user.devices = [];
            if (!user.trustedDevices)
                user.trustedDevices = [];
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
            yield user.save();
            logger_1.logger.info(`Successfully migrated facial data for user: ${userId}`);
            return true;
        }
        catch (error) {
            logger_1.logger.error(`Failed to migrate facial data for user ${userId}:`, error);
            return false;
        }
    });
}
/**
 * Associate device with user and update device trust status
 */
function associateDeviceWithUser(userId_1, deviceFingerprint_1) {
    return __awaiter(this, arguments, void 0, function* (userId, deviceFingerprint, isTrusted = false) {
        try {
            const user = yield user_model_1.User.findById(userId);
            const device = yield deviceInfo_schema_1.DeviceInfoModel.findOne({ deviceFingerprint });
            if (!user || !device) {
                logger_1.logger.error(`User or device not found: ${userId}, ${deviceFingerprint}`);
                return false;
            }
            // Associate device with user
            device.userId = user._id;
            yield device.save();
            // Add device to user's device list
            const deviceObjectId = device._id;
            if (!user.devices.includes(deviceObjectId)) {
                user.devices.push(deviceObjectId);
            }
            // Add to trusted devices if specified
            if (isTrusted && !user.trustedDevices.includes(deviceObjectId)) {
                user.trustedDevices.push(deviceObjectId);
                device.isTrusted = true;
                yield device.save();
            }
            // Set as primary device if it's the first device
            if (!user.primaryDevice && user.devices.length === 1) {
                user.primaryDevice = deviceObjectId;
            }
            yield user.save();
            logger_1.logger.info(`Associated device ${deviceFingerprint} with user ${userId}`);
            return true;
        }
        catch (error) {
            logger_1.logger.error(`Failed to associate device with user:`, error);
            return false;
        }
    });
}
/**
 * Update user's facial recognition statistics from authentication logs
 */
function updateFacialAuthStats(userId, successfulAuths, lastAuthDate) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const user = yield user_model_1.User.findById(userId);
            if (!user || !user.facialRecognition) {
                return false;
            }
            user.facialRecognition.authenticationCount = successfulAuths;
            if (lastAuthDate) {
                user.facialRecognition.lastAuthenticationDate = lastAuthDate;
            }
            yield user.save();
            return true;
        }
        catch (error) {
            logger_1.logger.error(`Failed to update facial auth stats for user ${userId}:`, error);
            return false;
        }
    });
}
/**
 * Clean up user's device list by removing non-existent devices
 */
function cleanupUserDevices(userId) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const user = yield user_model_1.User.findById(userId);
            if (!user)
                return false;
            // Check which devices still exist
            const existingDevices = yield deviceInfo_schema_1.DeviceInfoModel.find({
                _id: { $in: user.devices },
            }).select('_id');
            const existingDeviceIds = existingDevices.map((d) => d._id.toString());
            // Update user's device arrays
            user.devices = user.devices.filter((deviceId) => existingDeviceIds.includes(deviceId.toString()));
            user.trustedDevices = user.trustedDevices.filter((deviceId) => existingDeviceIds.includes(deviceId.toString()));
            // Clear primary device if it no longer exists
            if (user.primaryDevice &&
                !existingDeviceIds.includes(user.primaryDevice.toString())) {
                user.primaryDevice = undefined;
            }
            yield user.save();
            return true;
        }
        catch (error) {
            logger_1.logger.error(`Failed to cleanup devices for user ${userId}:`, error);
            return false;
        }
    });
}
/**
 * Get user's facial recognition and device summary
 */
function getUserSecuritySummary(userId) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b, _c, _d, _e;
        try {
            const user = yield user_model_1.User.findById(userId)
                .populate('devices')
                .populate('trustedDevices')
                .populate('primaryDevice');
            if (!user)
                return null;
            return {
                facialRecognition: {
                    isEnrolled: ((_a = user.facialRecognition) === null || _a === void 0 ? void 0 : _a.isEnrolled) || false,
                    enrollmentDate: (_b = user.facialRecognition) === null || _b === void 0 ? void 0 : _b.enrollmentDate,
                    lastAuthenticationDate: (_c = user.facialRecognition) === null || _c === void 0 ? void 0 : _c.lastAuthenticationDate,
                    authenticationCount: ((_d = user.facialRecognition) === null || _d === void 0 ? void 0 : _d.authenticationCount) || 0,
                    securitySettings: (_e = user.facialRecognition) === null || _e === void 0 ? void 0 : _e.securitySettings,
                },
                devices: {
                    total: user.devices.length,
                    trusted: user.trustedDevices.length,
                    primaryDevice: user.primaryDevice,
                    deviceList: user.devices,
                },
                securityProfile: user.securityProfile,
            };
        }
        catch (error) {
            logger_1.logger.error(`Failed to get security summary for user ${userId}:`, error);
            return null;
        }
    });
}
/**
 * Validate user's facial recognition setup
 */
function validateFacialSetup(user) {
    const issues = [];
    if (!user.facialRecognition) {
        issues.push('Facial recognition not configured');
        return { isValid: false, issues };
    }
    if (!user.facialRecognition.isEnrolled) {
        issues.push('User not enrolled in facial recognition');
    }
    if (!user.facialRecognition.faceDescriptors ||
        user.facialRecognition.faceDescriptors.length === 0) {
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
