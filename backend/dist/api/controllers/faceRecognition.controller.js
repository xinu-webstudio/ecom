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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaceRecognitionController = void 0;
const facialRecognition_service_1 = require("../services/facialRecognition.service");
const FacialRecognition_faceapi_service_1 = require("../services/FacialRecognition-faceapi.service");
const FacialRecognition_optimized_service_1 = require("../services/FacialRecognition-optimized.service");
const FacialRecognition_ultrafast_service_1 = require("../services/FacialRecognition-ultrafast.service");
const FacialRecognition_balanced_service_1 = require("../services/FacialRecognition-balanced.service");
const logger_1 = require("../../utils/logger");
const user_model_1 = require("../models/user.model");
const generateToken_1 = require("../utilities/generateToken");
const multer_1 = __importDefault(require("multer"));
const deviceInfo_utility_1 = require("../utilities/deviceInfo.utility");
// Configure multer for image uploads
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        }
        else {
            cb(new Error('Only image files are allowed'));
        }
    },
});
// Initialize services
const originalFaceService = new facialRecognition_service_1.FacialRecognitionService();
class FaceRecognitionController {
}
exports.FaceRecognitionController = FaceRecognitionController;
_a = FaceRecognitionController;
/**
 * Enroll user face using original service
 */
FaceRecognitionController.enrollFaceOriginal = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { userId } = req.body;
            const imageFile = req.file;
            if (!userId) {
                return res.status(400).json({
                    success: false,
                    message: 'User ID is required',
                });
            }
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const result = yield originalFaceService.enrollUserFace(userId, imageFile.buffer);
            logger_1.logger.info(`Face enrollment attempt for user ${userId}:`, result);
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: 'Face enrolled successfully',
                    quality: result.quality,
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: 'Face enrollment failed',
                    quality: result.quality,
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Face enrollment error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during face enrollment',
            });
        }
    }),
];
/**
 * Enroll user face using ML face-api.js service
 */
FaceRecognitionController.enrollFaceML = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        var _b;
        try {
            const { userId } = req.body;
            const imageFile = req.file;
            // If no userId provided, try to get from token
            let targetUserId = userId;
            if (!targetUserId) {
                const token = (_b = req.headers.authorization) === null || _b === void 0 ? void 0 : _b.replace('Bearer ', '');
                if (token) {
                    try {
                        // You might need to decode the token to get user ID
                        // For now, we'll require userId to be provided
                        return res.status(400).json({
                            success: false,
                            message: 'User ID is required for face enrollment',
                        });
                    }
                    catch (error) {
                        return res.status(401).json({
                            success: false,
                            message: 'Invalid authentication token',
                        });
                    }
                }
                else {
                    return res.status(400).json({
                        success: false,
                        message: 'User ID is required',
                    });
                }
            }
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const result = yield FacialRecognition_faceapi_service_1.mlFaceService.registerUserFace(targetUserId, imageFile.buffer);
            logger_1.logger.info(`ML Face enrollment attempt for user ${targetUserId}:`, result);
            // Return response in format expected by frontend
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: result.message,
                    data: {
                        faceId: targetUserId, // Use userId as faceId
                        quality: 1.0, // Face-api.js doesn't return quality, so we'll use 1.0
                    },
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: result.message,
                });
            }
        }
        catch (error) {
            logger_1.logger.error('ML Face enrollment error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during ML face enrollment',
            });
        }
    }),
];
/**
 * Authenticate user using original service
 */
FaceRecognitionController.authenticateOriginal = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const imageFile = req.file;
            const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
            const userAgent = req.get('User-Agent') || 'unknown';
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const result = yield originalFaceService.authenticateUser(imageFile.buffer, ipAddress, userAgent);
            logger_1.logger.info('Face authentication attempt:', {
                success: result.success,
                userId: result.userId,
                confidence: result.confidence,
                ipAddress,
            });
            res.status(result.success ? 200 : 401).json(result);
        }
        catch (error) {
            logger_1.logger.error('Face authentication error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during face authentication',
            });
        }
    }),
];
/**
 * Authenticate user using ML face-api.js service
 */
FaceRecognitionController.authenticateML = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const imageFile = req.file;
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const result = yield FacialRecognition_faceapi_service_1.mlFaceService.authenticateUser(imageFile.buffer);
            logger_1.logger.info('ML Face authentication attempt:', {
                success: result.success,
                userId: result.userId,
                confidence: result.confidence,
            });
            if (result.success && result.userId) {
                // Fetch user data from database
                const user = yield user_model_1.User.findById(result.userId).select('-password');
                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: 'User not found',
                    });
                }
                // Check if user has admin privileges
                if (user.role !== 'admin' && user.role !== 'superadmin') {
                    return res.status(403).json({
                        success: false,
                        message: 'Access denied - insufficient privileges',
                    });
                }
                // Generate authentication token
                const token = (0, generateToken_1.generateToken)(res, user);
                // Return response in format expected by frontend
                res.status(200).json({
                    success: true,
                    message: 'Face authenticated successfully',
                    data: {
                        token,
                        user: {
                            _id: user._id,
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            isActive: user.isActive,
                        },
                        userId: result.userId,
                        confidence: result.confidence,
                    },
                });
            }
            else {
                res.status(401).json({
                    success: false,
                    message: result.message || 'Authentication failed',
                });
            }
        }
        catch (error) {
            logger_1.logger.error('ML Face authentication error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during ML face authentication',
            });
        }
    }),
];
/**
 * Enroll user face using optimized service
 */
FaceRecognitionController.enrollFaceOptimized = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { userId } = req.body;
            const imageFile = req.file;
            let targetUserId = userId;
            if (!targetUserId) {
                return res.status(400).json({
                    success: false,
                    message: 'User ID is required',
                });
            }
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const startTime = Date.now();
            const result = yield FacialRecognition_optimized_service_1.optimizedFaceService.registerUserFace(targetUserId, imageFile.buffer);
            const totalTime = Date.now() - startTime;
            logger_1.logger.info(`Optimized Face enrollment attempt for user ${targetUserId}:`, Object.assign(Object.assign({}, result), { processingTime: totalTime }));
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: result.message,
                    data: {
                        faceId: targetUserId,
                        quality: 1.0,
                        processingTime: totalTime,
                    },
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: result.message,
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Optimized Face enrollment error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during optimized face enrollment',
            });
        }
    }),
];
/**
 * Authenticate user using optimized service
 */
FaceRecognitionController.authenticateOptimized = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const imageFile = req.file;
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const startTime = Date.now();
            const result = yield FacialRecognition_optimized_service_1.optimizedFaceService.authenticateUser(imageFile.buffer);
            const totalTime = Date.now() - startTime;
            logger_1.logger.info('Optimized Face authentication attempt:', {
                success: result.success,
                userId: result.userId,
                confidence: result.confidence,
                processingTime: totalTime,
            });
            if (result.success && result.userId) {
                const user = yield user_model_1.User.findById(result.userId).select('-password');
                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: 'User not found',
                    });
                }
                if (user.role !== 'admin' && user.role !== 'superadmin') {
                    return res.status(403).json({
                        success: false,
                        message: 'Access denied - insufficient privileges',
                    });
                }
                const token = (0, generateToken_1.generateToken)(res, user);
                res.status(200).json({
                    success: true,
                    message: 'Face authenticated successfully',
                    data: {
                        token,
                        user: {
                            _id: user._id,
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            isActive: user.isActive,
                        },
                        userId: result.userId,
                        confidence: result.confidence,
                        processingTime: totalTime,
                    },
                });
            }
            else {
                res.status(401).json({
                    success: false,
                    message: result.message || 'Authentication failed',
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Optimized Face authentication error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during optimized face authentication',
            });
        }
    }),
];
/**
 * Enroll user face using ultra-fast service
 */
FaceRecognitionController.enrollFaceUltraFast = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { userId } = req.body;
            const imageFile = req.file;
            let targetUserId = userId;
            if (!targetUserId) {
                return res.status(400).json({
                    success: false,
                    message: 'User ID is required',
                });
            }
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const startTime = Date.now();
            const result = yield FacialRecognition_ultrafast_service_1.ultraFastFaceService.registerUserFace(targetUserId, imageFile.buffer);
            const totalTime = Date.now() - startTime;
            logger_1.logger.info(`Ultra-fast Face enrollment attempt for user ${targetUserId}:`, Object.assign(Object.assign({}, result), { processingTime: totalTime }));
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: result.message,
                    data: {
                        faceId: targetUserId,
                        quality: 1.0,
                        processingTime: totalTime,
                    },
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: result.message,
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Ultra-fast Face enrollment error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during ultra-fast face enrollment',
            });
        }
    }),
];
/**
 * Authenticate user using ultra-fast service
 */
FaceRecognitionController.authenticateUltraFast = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const imageFile = req.file;
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const startTime = Date.now();
            const result = yield FacialRecognition_ultrafast_service_1.ultraFastFaceService.authenticateUser(imageFile.buffer);
            const totalTime = Date.now() - startTime;
            logger_1.logger.info('Ultra-fast Face authentication attempt:', {
                success: result.success,
                userId: result.userId,
                confidence: result.confidence,
                processingTime: totalTime,
            });
            if (result.success && result.userId) {
                const user = yield user_model_1.User.findById(result.userId).select('-password');
                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: 'User not found',
                    });
                }
                if (user.role !== 'admin' && user.role !== 'superadmin') {
                    return res.status(403).json({
                        success: false,
                        message: 'Access denied - insufficient privileges',
                    });
                }
                const token = (0, generateToken_1.generateToken)(res, user);
                res.status(200).json({
                    success: true,
                    message: 'Face authenticated ultra-fast',
                    data: {
                        token,
                        user: {
                            _id: user._id,
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            isActive: user.isActive,
                        },
                        userId: result.userId,
                        confidence: result.confidence,
                        processingTime: totalTime,
                    },
                });
            }
            else {
                res.status(401).json({
                    success: false,
                    message: result.message || 'Authentication failed',
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Ultra-fast Face authentication error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during ultra-fast face authentication',
            });
        }
    }),
];
/**
 * Enroll user face using balanced service (RECOMMENDED)
 */
FaceRecognitionController.enrollFaceBalanced = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const { userId } = req.body;
            const imageFile = req.file;
            let targetUserId = userId;
            if (!targetUserId) {
                return res.status(400).json({
                    success: false,
                    message: 'User ID is required',
                });
            }
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            const startTime = Date.now();
            const result = yield FacialRecognition_balanced_service_1.balancedFaceService.registerUserFace(targetUserId, imageFile.buffer);
            const totalTime = Date.now() - startTime;
            logger_1.logger.info(`Balanced Face enrollment attempt for user ${targetUserId}:`, Object.assign(Object.assign({}, result), { processingTime: totalTime }));
            if (result.success) {
                res.status(200).json({
                    success: true,
                    message: result.message,
                    data: {
                        faceId: targetUserId,
                        quality: 1.0,
                        processingTime: totalTime,
                    },
                });
            }
            else {
                res.status(400).json({
                    success: false,
                    message: result.message,
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Balanced Face enrollment error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error during balanced face enrollment',
            });
        }
    }),
];
/**
 * Authenticate user using balanced service (RECOMMENDED)
 */
FaceRecognitionController.authenticateBalanced = [
    upload.single('image'),
    (req, res) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const imageFile = req.file;
            if (!imageFile) {
                return res.status(400).json({
                    success: false,
                    message: 'Image file is required',
                });
            }
            // Extract comprehensive device information
            const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
            const securityMetrics = (0, deviceInfo_utility_1.analyzeSecurityRisk)(deviceInfo);
            const startTime = Date.now();
            const result = yield FacialRecognition_balanced_service_1.balancedFaceService.authenticateUser(imageFile.buffer, deviceInfo, securityMetrics);
            const totalTime = Date.now() - startTime;
            logger_1.logger.info('Balanced Face authentication attempt:', {
                success: result.success,
                userId: result.userId,
                confidence: result.confidence,
                processingTime: totalTime,
                deviceInfo: (0, deviceInfo_utility_1.formatDeviceInfoForLogging)(deviceInfo),
                securityMetrics: {
                    riskScore: securityMetrics.riskScore,
                    deviceTrustScore: securityMetrics.deviceTrustScore,
                    riskFactors: securityMetrics.riskFactors,
                },
            });
            if (result.success && result.userId) {
                const user = yield user_model_1.User.findById(result.userId).select('-password');
                if (!user) {
                    return res.status(401).json({
                        success: false,
                        message: 'User not found',
                    });
                }
                if (user.role !== 'admin' && user.role !== 'superadmin') {
                    return res.status(403).json({
                        success: false,
                        message: 'Access denied - insufficient privileges',
                    });
                }
                const token = (0, generateToken_1.generateToken)(res, user);
                res.status(200).json({
                    success: true,
                    message: 'Face authenticated securely',
                    data: {
                        token,
                        user: {
                            _id: user._id,
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            isActive: user.isActive,
                        },
                        userId: result.userId,
                        confidence: result.confidence,
                        processingTime: totalTime,
                        deviceSummary: (0, deviceInfo_utility_1.getDeviceSummary)(deviceInfo),
                        securityInfo: {
                            riskScore: securityMetrics.riskScore,
                            deviceTrustScore: securityMetrics.deviceTrustScore,
                            isSecureConnection: securityMetrics.riskScore < 30,
                        },
                    },
                });
            }
            else {
                res.status(401).json({
                    success: false,
                    message: result.message || 'Authentication failed',
                    deviceSummary: (0, deviceInfo_utility_1.getDeviceSummary)(deviceInfo),
                    securityInfo: {
                        riskScore: securityMetrics.riskScore,
                        deviceTrustScore: securityMetrics.deviceTrustScore,
                        riskFactors: securityMetrics.riskFactors,
                    },
                });
            }
        }
        catch (error) {
            // Extract device info for error logging even if main process failed
            const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
            const securityMetrics = (0, deviceInfo_utility_1.analyzeSecurityRisk)(deviceInfo);
            logger_1.logger.error('Balanced Face authentication error:', {
                error: error instanceof Error ? error.message : 'Unknown error',
                deviceInfo: (0, deviceInfo_utility_1.formatDeviceInfoForLogging)(deviceInfo),
                securityMetrics: {
                    riskScore: securityMetrics.riskScore,
                    deviceTrustScore: securityMetrics.deviceTrustScore,
                    riskFactors: securityMetrics.riskFactors,
                },
            });
            res.status(500).json({
                success: false,
                message: 'Internal server error during balanced face authentication',
                deviceSummary: (0, deviceInfo_utility_1.getDeviceSummary)(deviceInfo),
                securityInfo: {
                    riskScore: securityMetrics.riskScore,
                    deviceTrustScore: securityMetrics.deviceTrustScore,
                },
            });
        }
    }),
];
/**
 * Get service statistics
 */
FaceRecognitionController.getStats = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const mlStats = FacialRecognition_faceapi_service_1.mlFaceService.getStats();
        const optimizedStats = FacialRecognition_optimized_service_1.optimizedFaceService.getStats();
        const ultraFastStats = FacialRecognition_ultrafast_service_1.ultraFastFaceService.getStats();
        const balancedStats = yield FacialRecognition_balanced_service_1.balancedFaceService.getStats(); // Now async
        res.status(200).json({
            success: true,
            data: {
                mlService: mlStats,
                optimizedService: optimizedStats,
                ultraFastService: ultraFastStats,
                balancedService: balancedStats,
                originalService: {
                    isInitialized: true,
                },
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Error getting face recognition stats:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error getting stats',
        });
    }
});
/**
 * Delete user face data from ML service
 */
FaceRecognitionController.deleteUserFace = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'User ID is required',
            });
        }
        const deleted = yield FacialRecognition_faceapi_service_1.mlFaceService.deleteUserFace(userId);
        res.status(200).json({
            success: true,
            message: deleted
                ? 'User face data deleted successfully'
                : 'No face data found for user',
            deleted,
        });
    }
    catch (error) {
        logger_1.logger.error('Error deleting user face data:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error deleting face data',
        });
    }
});
/**
 * Update ML service threshold
 */
FaceRecognitionController.updateThreshold = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { threshold } = req.body;
        if (typeof threshold !== 'number' || threshold <= 0 || threshold > 1) {
            return res.status(400).json({
                success: false,
                message: 'Threshold must be a number between 0 and 1',
            });
        }
        FacialRecognition_faceapi_service_1.mlFaceService.updateThreshold(threshold);
        res.status(200).json({
            success: true,
            message: 'Threshold updated successfully',
            threshold,
        });
    }
    catch (error) {
        logger_1.logger.error('Error updating threshold:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error updating threshold',
        });
    }
});
