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
const express_1 = __importDefault(require("express"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const multer_1 = require("../utilities/multer");
const facialRecognition_service_1 = __importDefault(require("../services/facialRecognition.service"));
const generateToken_1 = require("../utilities/generateToken");
const logger_1 = require("../../utils/logger");
const user_model_1 = require("../models/user.model");
const facialProfile_schema_1 = __importDefault(require("../../database/schemas/facialProfile.schema"));
const router = express_1.default.Router();
router.get('/hello', (req, res) => {
    res.json({
        success: true,
        message: 'Hello from facial recognition API',
    });
});
/**
 * Debug endpoint to check facial profiles
 */
router.get('/debug/profiles', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const profiles = yield facialProfile_schema_1.default.find({})
            .select('+faceDescriptors')
            .lean();
        const debugInfo = profiles.map((profile) => {
            var _a, _b, _c, _d;
            return ({
                userId: profile.userId,
                isActive: profile.isActive,
                descriptorsCount: ((_a = profile.faceDescriptors) === null || _a === void 0 ? void 0 : _a.length) || 0,
                descriptorTypes: ((_b = profile.faceDescriptors) === null || _b === void 0 ? void 0 : _b.map((d) => typeof d)) || [],
                descriptorSamples: ((_c = profile.faceDescriptors) === null || _c === void 0 ? void 0 : _c.map((d) => typeof d === 'string' ? d.substring(0, 16) + '...' : d)) || [],
                enrollmentPhotos: ((_d = profile.enrollmentPhotos) === null || _d === void 0 ? void 0 : _d.length) || 0,
                lastLogin: profile.lastLogin,
            });
        });
        res.json({
            success: true,
            data: {
                totalProfiles: profiles.length,
                profiles: debugInfo,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Debug profiles error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get debug info',
        });
    }
}));
/**
 * Test facial authentication with any image (for debugging)
 */
router.post('/debug/test-auth', multer_1.upload.single('faceImage'), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Face image is required for testing',
            });
        }
        console.log('🧪 DEBUG: Testing facial authentication...');
        const result = yield facialRecognition_service_1.default.authenticateUser(req.file.buffer, req.ip || 'test-ip', req.get('User-Agent') || 'test-agent');
        res.json({
            success: true,
            testResult: result,
            imageSize: req.file.buffer.length,
            message: 'Test completed - check console for detailed logs',
        });
    }
    catch (error) {
        logger_1.logger.error('Test auth error:', error);
        res.status(500).json({
            success: false,
            message: 'Test failed',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
}));
/**
 * SECURITY: Clear ALL legacy data and force secure re-enrollment
 */
router.delete('/security/clear-all-legacy', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Remove ALL legacy string descriptors from ALL profiles for security
        const result = yield facialProfile_schema_1.default.updateMany({}, {
            $pull: {
                faceDescriptors: { $type: 'string' }, // Remove ALL string hashes
            },
        });
        // Only remove profiles with no descriptors (keep profiles with at least 1)
        const cleanupResult = yield facialProfile_schema_1.default.deleteMany({
            faceDescriptors: { $size: 0 }, // Only remove profiles with no descriptors
        });
        res.json({
            success: true,
            message: 'All legacy data cleared for security',
            profilesUpdated: result.modifiedCount,
            profilesRemoved: cleanupResult.deletedCount,
        });
    }
    catch (error) {
        logger_1.logger.error('Clear all legacy error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clear legacy data',
        });
    }
}));
/**
 * Clear legacy data for specific user (for testing)
 */
router.delete('/debug/clear-legacy/:userId', (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { userId } = req.params;
        // Remove only legacy string descriptors, keep new feature arrays
        const result = yield facialProfile_schema_1.default.findOneAndUpdate({ userId }, {
            $pull: {
                faceDescriptors: { $type: 'string' }, // Remove only string hashes
            },
        }, { new: true });
        res.json({
            success: true,
            message: 'Legacy data cleared',
            remainingDescriptors: ((_a = result === null || result === void 0 ? void 0 : result.faceDescriptors) === null || _a === void 0 ? void 0 : _a.length) || 0,
        });
    }
    catch (error) {
        logger_1.logger.error('Clear legacy error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clear legacy data',
        });
    }
}));
/**
 * Get user's facial profile
 */
router.get('/profile', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    try {
        const facialProfile = yield facialProfile_schema_1.default.findOne({
            userId: req.id,
        }).select('+faceDescriptors');
        if (!facialProfile) {
            return res.status(404).json({
                success: false,
                message: 'Facial profile not found',
            });
        }
        // Get recent login history (last 10 attempts)
        const loginHistory = ((_a = facialProfile.loginHistory) === null || _a === void 0 ? void 0 : _a.slice(-10).reverse()) || [];
        res.json({
            success: true,
            data: {
                isActive: facialProfile.isActive,
                enrollmentPhotos: facialProfile.enrollmentPhotos || [],
                securitySettings: {
                    requireLiveness: ((_b = facialProfile.securitySettings) === null || _b === void 0 ? void 0 : _b.requireLiveness) || false,
                    confidenceThreshold: ((_c = facialProfile.securitySettings) === null || _c === void 0 ? void 0 : _c.confidenceThreshold) || 0.8,
                    maxAttempts: ((_d = facialProfile.securitySettings) === null || _d === void 0 ? void 0 : _d.maxAttempts) || 3,
                },
                loginHistory: loginHistory.map((entry) => ({
                    timestamp: entry.timestamp,
                    confidence: entry.confidence,
                    success: entry.success,
                    ipAddress: entry.ipAddress,
                })),
                lastLogin: (_e = loginHistory.find((entry) => entry.success)) === null || _e === void 0 ? void 0 : _e.timestamp,
                enrollmentCount: ((_f = facialProfile.faceDescriptors) === null || _f === void 0 ? void 0 : _f.length) || 0,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Get facial profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get facial profile',
        });
    }
}));
/**
 * Enroll user face for recognition
 */
router.post('/enroll', auth_middleware_1.isAuthenticated, multer_1.upload.single('faceImage'), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Face image is required',
            });
        }
        const result = yield facialRecognition_service_1.default.enrollUserFace(req.id, req.file.buffer);
        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: 'Face enrollment failed. Please ensure good lighting and face visibility.',
                quality: result.quality,
            });
        }
        res.json({
            success: true,
            message: 'Face enrolled successfully',
            data: {
                faceId: result.faceId,
                quality: result.quality,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Face enrollment error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to enroll face',
        });
    }
}));
/**
 * Authenticate user using facial recognition
 */
router.post('/authenticate', multer_1.upload.single('faceImage'), (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Face image is required',
            });
        }
        const ipAddress = req.ip || req.socket.remoteAddress || '';
        const userAgent = req.get('User-Agent') || '';
        console.log(ipAddress, 'user ip');
        console.log(userAgent, 'user agent');
        const result = yield facialRecognition_service_1.default.authenticateUser(req.file.buffer, ipAddress, userAgent);
        if (!result.success) {
            return res.status(401).json({
                success: false,
                message: result.message || 'Authentication failed',
            });
        }
        // Fetch user details for token generation
        const user = yield user_model_1.User.findById(result.userId);
        if (!user) {
            return res.status(500).json({
                success: false,
                message: 'User not found',
            });
        }
        // Generate JWT token for authenticated user
        const token = (0, generateToken_1.generateToken)(res, user);
        // Remove sensitive data from user object
        const userWithoutPassword = yield user_model_1.User.findById(result.userId).select('-password');
        res.json({
            success: true,
            message: 'Authentication successful',
            data: {
                token,
                userId: result.userId,
                confidence: result.confidence,
                user: userWithoutPassword, // Include user data for frontend
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Facial authentication error:', error);
        res.status(500).json({
            success: false,
            message: 'Authentication failed',
        });
    }
}));
/**
 * Delete user's facial profile
 */
router.delete('/profile', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const facialProfile = yield facialProfile_schema_1.default.findOneAndDelete({
            userId: req.id,
        });
        if (!facialProfile) {
            return res.status(404).json({
                success: false,
                message: 'Facial profile not found',
            });
        }
        res.json({
            success: true,
            message: 'Facial profile deleted successfully',
        });
    }
    catch (error) {
        logger_1.logger.error('Delete facial profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete facial profile',
        });
    }
}));
/**
 * Get facial recognition settings
 */
router.get('/settings', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Implementation to get facial recognition settings
        res.json({
            success: true,
            data: {
            // Facial recognition settings
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Get facial settings error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get facial recognition settings',
        });
    }
}));
/**
 * Update facial recognition security settings
 */
router.patch('/security-settings', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { requireLiveness, confidenceThreshold, maxAttempts, isActive } = req.body;
        const updateData = {};
        if (typeof requireLiveness === 'boolean') {
            updateData['securitySettings.requireLiveness'] = requireLiveness;
        }
        if (typeof confidenceThreshold === 'number' &&
            confidenceThreshold >= 0.1 &&
            confidenceThreshold <= 1.0) {
            updateData['securitySettings.confidenceThreshold'] =
                confidenceThreshold;
        }
        if (typeof maxAttempts === 'number' &&
            maxAttempts >= 1 &&
            maxAttempts <= 10) {
            updateData['securitySettings.maxAttempts'] = maxAttempts;
        }
        if (typeof isActive === 'boolean') {
            updateData.isActive = isActive;
        }
        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid settings provided',
            });
        }
        const facialProfile = yield facialProfile_schema_1.default.findOneAndUpdate({ userId: req.id }, { $set: updateData }, { new: true, upsert: false });
        if (!facialProfile) {
            return res.status(404).json({
                success: false,
                message: 'Facial profile not found',
            });
        }
        res.json({
            success: true,
            message: 'Security settings updated successfully',
            data: {
                securitySettings: facialProfile.securitySettings,
                isActive: facialProfile.isActive,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Update facial security settings error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update security settings',
        });
    }
}));
/**
 * Get authentication history
 */
router.get('/login-history', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const facialProfile = yield facialProfile_schema_1.default.findOne({ userId: req.id });
        if (!facialProfile) {
            return res.json({
                success: true,
                data: [],
            });
        }
        const loginHistory = ((_a = facialProfile.loginHistory) === null || _a === void 0 ? void 0 : _a.map((entry) => ({
            timestamp: entry.timestamp,
            confidence: entry.confidence,
            success: entry.success,
            ipAddress: entry.ipAddress,
            userAgent: entry.userAgent,
        }))) || [];
        res.json({
            success: true,
            data: loginHistory.reverse(), // Most recent first
        });
    }
    catch (error) {
        logger_1.logger.error('Get login history error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get login history',
        });
    }
}));
exports.default = router;
