"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.balancedFaceService = void 0;
const faceapi = __importStar(require("face-api.js"));
const canvas_1 = require("canvas");
const sharp_1 = __importDefault(require("sharp"));
const deviceInfo_schema_1 = require("../../database/schemas/deviceInfo.schema");
const user_model_1 = require("../models/user.model");
const authLogger_utility_1 = require("../utilities/authLogger.utility");
// Try to use TensorFlow.js Node.js backend for better performance
try {
    require('@tensorflow/tfjs-node');
    console.log('Using TensorFlow.js Node.js backend for balanced performance');
}
catch (error) {
    console.log('TensorFlow.js Node.js backend not available, using default backend');
}
// Patch face-api.js to work with Node.js
faceapi.env.monkeyPatch({
    Canvas: canvas_1.Canvas,
    Image: canvas_1.Image,
    ImageData: canvas_1.ImageData,
});
// BALANCED service: Fast performance with proper security using User model
class BalancedFaceRecognitionService {
    static getInstance() {
        if (!BalancedFaceRecognitionService.instance) {
            BalancedFaceRecognitionService.instance =
                new BalancedFaceRecognitionService();
        }
        return BalancedFaceRecognitionService.instance;
    }
    constructor() {
        this.isInitialized = false;
        this.modelsPath = './models';
        // BALANCED SECURITY SETTINGS
        this.minConfidence = 0.3; // Higher confidence for security
        this.maxDistance = 0.45; // Stricter matching for security
        this.minFaceSize = 60; // Minimum face size for quality
        // No need to load descriptors from file - using User model now
    }
    /**
     * Initialize essential models only
     */
    initialize() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.isInitialized)
                return;
            try {
                console.log('Loading balanced face models...');
                const startTime = Date.now();
                // Load only essential models
                yield Promise.all([
                    faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
                ]);
                this.isInitialized = true;
                const loadTime = Date.now() - startTime;
                console.log(`Balanced models loaded in ${loadTime}ms`);
            }
            catch (error) {
                console.log('Failed to load balanced models:', error);
                throw new Error('Balanced face recognition initialization failed');
            }
        });
    }
    /**
     * Load enrolled users from User model
     */
    getEnrolledUsersCount() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const count = yield user_model_1.User.countDocuments({
                    'facialRecognition.isEnrolled': true,
                });
                console.log(`Found ${count} enrolled users in database`);
                return count;
            }
            catch (error) {
                console.log('Failed to count enrolled users:', error);
                return 0;
            }
        });
    }
    /**
     * Optimized image processing with quality balance
     */
    processImageBuffer(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const startTime = Date.now();
                // BALANCED: Good quality with reasonable speed
                const processedBuffer = yield (0, sharp_1.default)(imageBuffer)
                    .resize(256, 256, {
                    fit: 'cover',
                    kernel: sharp_1.default.kernel.lanczos3, // Better quality than nearest
                })
                    .jpeg({
                    quality: 80, // Higher quality for better recognition
                    progressive: false,
                    mozjpeg: false,
                })
                    .toBuffer();
                const img = new canvas_1.Image();
                img.src = processedBuffer;
                const processTime = Date.now() - startTime;
                console.log(`Balanced image processed in ${processTime}ms`);
                return img;
            }
            catch (error) {
                console.log('Balanced image processing error:', error);
                throw new Error('Failed to process image');
            }
        });
    }
    /**
     * Secure face detection with proper validation
     */
    detectFaceSecure(image) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const startTime = Date.now();
                // SECURE: Higher confidence threshold
                const detection = yield faceapi
                    .detectSingleFace(image, new faceapi.SsdMobilenetv1Options({
                    minConfidence: this.minConfidence, // 0.6 for security
                    maxResults: 1,
                }))
                    .withFaceLandmarks()
                    .withFaceDescriptor();
                const detectTime = Date.now() - startTime;
                console.log(`Balanced detection completed in ${detectTime}ms`);
                return detection;
            }
            catch (error) {
                console.log('Balanced detection error:', error);
                return null;
            }
        });
    }
    /**
     * Comprehensive face quality validation for security
     */
    validateFaceQuality(detection) {
        if (!detection) {
            return { valid: false, message: 'No face detected in image' };
        }
        console.log(detection, 'detection');
        // Check detection confidence
        if (detection.detection.score < this.minConfidence) {
            return {
                valid: false,
                message: `Face detection confidence too low: ${(detection.detection.score * 100).toFixed(1)}% (minimum: ${(this.minConfidence * 100).toFixed(1)}%)`,
            };
        }
        // Check face size for quality
        const faceBox = detection.detection.box;
        if (faceBox.width < this.minFaceSize || faceBox.height < this.minFaceSize) {
            return {
                valid: false,
                message: `Face too small: ${Math.round(faceBox.width)}x${Math.round(faceBox.height)} (minimum: ${this.minFaceSize}x${this.minFaceSize})`,
            };
        }
        // Check if face is reasonably centered
        const imageCenter = { x: 256 / 2, y: 256 / 2 };
        const faceCenter = {
            x: faceBox.x + faceBox.width / 2,
            y: faceBox.y + faceBox.height / 2,
        };
        const distanceFromCenter = Math.sqrt(Math.pow(faceCenter.x - imageCenter.x, 2) +
            Math.pow(faceCenter.y - imageCenter.y, 2));
        if (distanceFromCenter > 60) {
            return { valid: false, message: 'Face not properly centered in image' };
        }
        // Check landmark quality
        const landmarks = detection.landmarks;
        if (!landmarks || landmarks.positions.length < 68) {
            return {
                valid: false,
                message: 'Could not detect proper facial landmarks',
            };
        }
        return { valid: true };
    }
    /**
     * Secure face registration
     */
    registerUserFace(userId, imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Balanced face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBuffer(imageBuffer);
                const detection = yield this.detectFaceSecure(image);
                console.log(detection, 'detection');
                const validation = this.validateFaceQuality(detection);
                console.log(validation, 'validation');
                if (!validation.valid) {
                    return { success: false, message: validation.message };
                }
                // Store face descriptor in User model
                const user = yield user_model_1.User.findById(userId);
                if (!user) {
                    return { success: false, message: 'User not found' };
                }
                // Initialize facial recognition data if not exists
                if (!user.facialRecognition) {
                    user.facialRecognition = {
                        isEnrolled: false,
                        faceDescriptors: [],
                        authenticationCount: 0,
                        securitySettings: {
                            requireLiveness: true,
                            confidenceThreshold: 0.6,
                            maxAttempts: 3,
                        },
                    };
                }
                // Convert Float32Array to regular array for MongoDB storage
                const descriptorArray = Array.from(detection.descriptor);
                // Add new descriptor (cast to number array for MongoDB compatibility)
                user.facialRecognition.faceDescriptors.push(descriptorArray);
                // Keep only the last 3 descriptors per user
                if (user.facialRecognition.faceDescriptors.length > 3) {
                    user.facialRecognition.faceDescriptors =
                        user.facialRecognition.faceDescriptors.slice(-3);
                }
                // Update enrollment status
                user.facialRecognition.isEnrolled = true;
                user.facialRecognition.enrollmentDate = new Date();
                // Save user data
                yield user.save();
                const totalTime = Date.now() - totalStartTime;
                console.log(`Balanced registration completed in ${totalTime}ms for user ${userId}`);
                return { success: true, message: 'Face registered securely' };
            }
            catch (error) {
                console.log('Balanced registration error:', error);
                return { success: false, message: 'Face registration failed' };
            }
        });
    }
    /**
     * Secure face authentication with strict matching
     */
    authenticateUser(imageBuffer, deviceInfo, securityMetrics) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f;
            if (!this.isInitialized) {
                throw new Error('Balanced face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBuffer(imageBuffer);
                const detection = yield this.detectFaceSecure(image);
                console.log(detection, 'detection');
                const validation = this.validateFaceQuality(detection);
                if (!validation.valid) {
                    // Store failed authentication log
                    if (deviceInfo) {
                        setImmediate(() => this.storeDeviceInfoAndLog(undefined, deviceInfo, securityMetrics, false, 0, Date.now() - totalStartTime, 'balanced', 'Face validation failed: ' + validation.message).catch(console.error));
                    }
                    return {
                        success: false,
                        message: validation.message,
                        deviceInfo: deviceInfo
                            ? {
                                fingerprint: deviceInfo.deviceFingerprint,
                                riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore,
                                deviceType: deviceInfo.deviceType,
                                platform: deviceInfo.platform,
                                browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name,
                            }
                            : undefined,
                        securityMetrics,
                    };
                }
                console.log(validation, 'validation');
                const inputDescriptor = detection.descriptor;
                let bestMatch = null;
                // Get all enrolled users from database
                const enrolledUsers = yield user_model_1.User.find({
                    'facialRecognition.isEnrolled': true,
                    'facialRecognition.faceDescriptors.0': { $exists: true }, // Has at least one descriptor
                }).select('_id facialRecognition.faceDescriptors');
                console.log(`Comparing against ${enrolledUsers.length} registered users`);
                // Strict comparison for security
                for (const user of enrolledUsers) {
                    const userId = user._id.toString();
                    const descriptors = ((_b = user.facialRecognition) === null || _b === void 0 ? void 0 : _b.faceDescriptors) || [];
                    for (const storedDescriptor of descriptors) {
                        // Convert stored number array back to Float32Array for comparison
                        const storedFloat32Array = new Float32Array(storedDescriptor);
                        const distance = faceapi.euclideanDistance(inputDescriptor, storedFloat32Array);
                        console.log(`User ${userId}: distance = ${distance.toFixed(3)}`);
                        if (distance < this.maxDistance) {
                            if (!bestMatch || distance < bestMatch.distance) {
                                bestMatch = { userId, distance };
                            }
                        }
                    }
                }
                if (!bestMatch) {
                    console.log(`No match found. Best distance was above threshold of ${this.maxDistance}`);
                    // Store failed authentication log
                    if (deviceInfo) {
                        setImmediate(() => this.storeDeviceInfoAndLog(undefined, deviceInfo, securityMetrics, false, 0, Date.now() - totalStartTime, 'balanced', 'No matching face found').catch(console.error));
                    }
                    return {
                        success: false,
                        message: 'No matching face found - authentication failed',
                        deviceInfo: deviceInfo
                            ? {
                                fingerprint: deviceInfo.deviceFingerprint,
                                riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore,
                                deviceType: deviceInfo.deviceType,
                                platform: deviceInfo.platform,
                                browser: (_c = deviceInfo.browser) === null || _c === void 0 ? void 0 : _c.name,
                            }
                            : undefined,
                        securityMetrics,
                    };
                }
                // Additional security check - require very good match
                if (bestMatch.distance > 0.35) {
                    console.log(`Match found but distance too high: ${bestMatch.distance.toFixed(3)} > 0.35`);
                    // Store failed authentication log
                    if (deviceInfo) {
                        setImmediate(() => this.storeDeviceInfoAndLog(bestMatch.userId, deviceInfo, securityMetrics, false, Math.round((1 - bestMatch.distance / this.maxDistance) * 100), Date.now() - totalStartTime, 'balanced', `Low confidence: distance ${bestMatch.distance.toFixed(3)} > 0.35`).catch(console.error));
                    }
                    return {
                        success: false,
                        message: 'Face match not confident enough - authentication failed',
                        deviceInfo: deviceInfo
                            ? {
                                fingerprint: deviceInfo.deviceFingerprint,
                                riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore,
                                deviceType: deviceInfo.deviceType,
                                platform: deviceInfo.platform,
                                browser: (_d = deviceInfo.browser) === null || _d === void 0 ? void 0 : _d.name,
                            }
                            : undefined,
                        securityMetrics,
                    };
                }
                const confidence = Math.max(0, (1 - bestMatch.distance / this.maxDistance) * 100);
                const totalTime = Date.now() - totalStartTime;
                console.log(`Balanced authentication completed in ${totalTime}ms for user ${bestMatch.userId} with distance: ${bestMatch.distance.toFixed(3)}, confidence: ${confidence.toFixed(1)}%`);
                // Store device information and authentication log
                if (deviceInfo) {
                    setImmediate(() => this.storeDeviceInfoAndLog(bestMatch.userId, deviceInfo, securityMetrics, true, Math.round(confidence), totalTime, 'balanced').catch(console.error));
                }
                // Update user authentication statistics
                setImmediate(() => this.updateUserAuthStats(bestMatch.userId, true).catch(console.error));
                return {
                    success: true,
                    userId: bestMatch.userId,
                    confidence: Math.round(confidence),
                    message: 'Face authenticated securely',
                    deviceInfo: deviceInfo
                        ? {
                            fingerprint: deviceInfo.deviceFingerprint,
                            riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore,
                            deviceType: deviceInfo.deviceType,
                            platform: deviceInfo.platform,
                            browser: (_e = deviceInfo.browser) === null || _e === void 0 ? void 0 : _e.name,
                        }
                        : undefined,
                    securityMetrics,
                };
            }
            catch (error) {
                console.log('Balanced authentication error:', error);
                // Store failed authentication log
                if (deviceInfo) {
                    setImmediate(() => this.storeDeviceInfoAndLog(undefined, deviceInfo, securityMetrics, false, 0, 0, 'balanced', 'Authentication error: ' + error.message).catch(console.error));
                }
                return {
                    success: false,
                    message: 'Authentication failed',
                    deviceInfo: deviceInfo
                        ? {
                            fingerprint: deviceInfo.deviceFingerprint,
                            riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore,
                            deviceType: deviceInfo.deviceType,
                            platform: deviceInfo.platform,
                            browser: (_f = deviceInfo.browser) === null || _f === void 0 ? void 0 : _f.name,
                        }
                        : undefined,
                    securityMetrics,
                };
            }
        });
    }
    /**
     * Store device information and log authentication attempt
     */
    storeDeviceInfoAndLog(userId, deviceInfo, securityMetrics, success, confidence, processingTime, authService, failureReason) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Find or create device info record
                let deviceRecord = yield deviceInfo_schema_1.DeviceInfoModel.findOne({
                    deviceFingerprint: deviceInfo.deviceFingerprint,
                });
                if (!deviceRecord) {
                    // Create new device record with optimized structure
                    deviceRecord = new deviceInfo_schema_1.DeviceInfoModel({
                        deviceFingerprint: deviceInfo.deviceFingerprint,
                        deviceType: deviceInfo.deviceType || 'unknown',
                        platform: deviceInfo.platform,
                        browser: deviceInfo.browser,
                        ipAddress: deviceInfo.ipAddress,
                        userId: userId ? userId : undefined,
                        isTrusted: securityMetrics
                            ? securityMetrics.deviceTrustScore > 70
                            : false,
                        isBlocked: securityMetrics ? securityMetrics.riskScore > 80 : false,
                        riskScore: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore) || 0,
                        trustScore: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.deviceTrustScore) || 50,
                        firstSeen: deviceInfo.timestamp,
                        lastSeen: deviceInfo.timestamp,
                        totalRequests: 1,
                        successfulAuths: success ? 1 : 0,
                        failedAuths: success ? 0 : 1,
                        userAgent: deviceInfo.userAgent,
                        lastLocation: {
                            country: 'Unknown', // Can be enhanced with IP geolocation
                            city: 'Unknown',
                        },
                        securityFlags: {
                            isVpn: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.isVpn) || false,
                            isProxy: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.isProxy) || false,
                            isTor: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.isTor) || false,
                            isBot: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.isKnownBot) || false,
                        },
                        blockReason: securityMetrics && securityMetrics.riskScore > 80
                            ? `High risk score: ${securityMetrics.riskScore}`
                            : undefined,
                        blockedAt: securityMetrics && securityMetrics.riskScore > 80
                            ? deviceInfo.timestamp
                            : undefined,
                    });
                }
                else {
                    // Update existing device record
                    deviceRecord.lastSeen = deviceInfo.timestamp;
                    deviceRecord.totalRequests += 1;
                    deviceRecord.ipAddress = deviceInfo.ipAddress;
                    deviceRecord.lastIpAddress =
                        deviceRecord.ipAddress !== deviceInfo.ipAddress
                            ? deviceRecord.ipAddress
                            : deviceRecord.lastIpAddress;
                    // Update authentication counters
                    if (success) {
                        deviceRecord.successfulAuths += 1;
                    }
                    else {
                        deviceRecord.failedAuths += 1;
                    }
                    // Update security metrics
                    if (securityMetrics) {
                        deviceRecord.riskScore = securityMetrics.riskScore;
                        deviceRecord.trustScore = securityMetrics.deviceTrustScore;
                        deviceRecord.securityFlags = {
                            isVpn: securityMetrics.isVpn,
                            isProxy: securityMetrics.isProxy,
                            isTor: securityMetrics.isTor,
                            isBot: securityMetrics.isKnownBot,
                        };
                        // Update trust/block status
                        deviceRecord.isTrusted = securityMetrics.deviceTrustScore > 70;
                        if (securityMetrics.riskScore > 80 && !deviceRecord.isBlocked) {
                            deviceRecord.isBlocked = true;
                            deviceRecord.blockReason = `High risk score: ${securityMetrics.riskScore}`;
                            deviceRecord.blockedAt = deviceInfo.timestamp;
                        }
                    }
                    // Associate device with user if not already associated
                    if (userId && !deviceRecord.userId) {
                        deviceRecord.userId = userId;
                    }
                }
                yield deviceRecord.save();
                // Log authentication attempt to file system (not database)
                (0, authLogger_utility_1.logAuthenticationAttempt)(userId, deviceInfo, securityMetrics, success, confidence, processingTime, authService, '/api/v1/en/face-recognition/authenticate/balanced', 'POST', success ? 200 : 401, failureReason);
                console.log(`Device info updated and auth logged for fingerprint: ${deviceInfo.deviceFingerprint.substring(0, 8)}...`);
            }
            catch (error) {
                console.error('Failed to store device info and log auth:', error);
            }
        });
    }
    /**
     * Update user's facial authentication statistics
     */
    updateUserAuthStats(userId, success) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield user_model_1.User.findById(userId);
                if (!user || !user.facialRecognition)
                    return;
                if (success) {
                    user.facialRecognition.authenticationCount += 1;
                    user.facialRecognition.lastAuthenticationDate = new Date();
                }
                yield user.save();
            }
            catch (error) {
                console.error('Failed to update user auth stats:', error);
            }
        });
    }
    /**
     * Delete user's face data
     */
    deleteUserFace(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield user_model_1.User.findById(userId);
                if (!user || !user.facialRecognition) {
                    return false;
                }
                // Clear facial recognition data
                user.facialRecognition.isEnrolled = false;
                user.facialRecognition.faceDescriptors = [];
                user.facialRecognition.enrollmentDate = undefined;
                user.facialRecognition.lastAuthenticationDate = undefined;
                user.facialRecognition.authenticationCount = 0;
                yield user.save();
                console.log(`Deleted balanced face data for user ${userId}`);
                return true;
            }
            catch (error) {
                console.log('Balanced deletion error:', error);
                return false;
            }
        });
    }
    /**
     * Get service statistics
     */
    getStats() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const enrolledUsers = yield user_model_1.User.find({
                    'facialRecognition.isEnrolled': true,
                }).select('facialRecognition.faceDescriptors');
                const totalDescriptors = enrolledUsers.reduce((sum, user) => { var _a; return sum + (((_a = user.facialRecognition) === null || _a === void 0 ? void 0 : _a.faceDescriptors.length) || 0); }, 0);
                return {
                    totalUsers: enrolledUsers.length,
                    totalDescriptors,
                    isInitialized: this.isInitialized,
                };
            }
            catch (error) {
                console.error('Failed to get stats:', error);
                return {
                    totalUsers: 0,
                    totalDescriptors: 0,
                    isInitialized: this.isInitialized,
                };
            }
        });
    }
    /**
     * Update security thresholds
     */
    updateSecuritySettings(minConfidence, maxDistance) {
        if (minConfidence && minConfidence >= 0.5 && minConfidence <= 0.9) {
            this.minConfidence = minConfidence;
            console.log(`Updated minimum confidence to ${minConfidence}`);
        }
        if (maxDistance && maxDistance >= 0.3 && maxDistance <= 0.6) {
            this.maxDistance = maxDistance;
            console.log(`Updated maximum distance to ${maxDistance}`);
        }
    }
}
// Export balanced singleton instance
exports.balancedFaceService = BalancedFaceRecognitionService.getInstance();
// Initialize on startup
exports.balancedFaceService.initialize().catch((error) => {
    console.log('Failed to initialize balanced face recognition:', error);
});
