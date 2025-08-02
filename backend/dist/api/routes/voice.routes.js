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
const voiceProcessing_service_1 = __importDefault(require("../services/voiceProcessing.service"));
const logger_1 = require("../../utils/logger");
const voice_controller_1 = require("../controllers/voice.controller");
const deviceInfo_utility_1 = require("../utilities/deviceInfo.utility");
const user_model_1 = require("../models/user.model");
const router = express_1.default.Router();
/**
 * Process voice command (FREE - text input from browser speech recognition)
 */
router.post('/process-command', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { transcript } = req.body;
        if (!transcript) {
            return res.status(400).json({
                success: false,
                message: 'Transcript is required',
            });
        }
        const result = yield voiceProcessing_service_1.default.processVoiceCommand(transcript, req.id);
        res.json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        logger_1.logger.error('Voice command processing error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process voice command',
        });
    }
}));
/**
 * Convert text to speech
 */
router.post('/text-to-speech', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { text, voiceSettings } = req.body;
        if (!text) {
            return res.status(400).json({
                success: false,
                message: 'Text is required',
            });
        }
        const result = yield voiceProcessing_service_1.default.textToSpeech(text, voiceSettings);
        // Since we're using browser-based TTS, return instructions
        res.json({
            success: true,
            data: {
                text,
                voiceSettings,
                message: result.message,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Text-to-speech error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to convert text to speech',
        });
    }
}));
/**
 * Train voice profile
 */
router.post('/train-profile', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { voiceCommands } = req.body;
        if (!voiceCommands || !Array.isArray(voiceCommands)) {
            return res.status(400).json({
                success: false,
                message: 'Voice commands array is required',
            });
        }
        yield voiceProcessing_service_1.default.trainVoiceProfile(req.id, voiceCommands);
        res.json({
            success: true,
            message: 'Voice profile trained successfully',
        });
    }
    catch (error) {
        logger_1.logger.error('Voice profile training error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to train voice profile',
        });
    }
}));
/**
 * Get voice profile settings
 */
router.get('/profile', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Implementation to get user voice profile
        res.json({
            success: true,
            data: {
            // Voice profile data
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Get voice profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get voice profile',
        });
    }
}));
/**
 * Update voice preferences
 */
router.patch('/preferences', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { language, speechRate, volume, voiceGender } = req.body;
        // Implementation to update voice preferences
        res.json({
            success: true,
            message: 'Voice preferences updated successfully',
        });
    }
    catch (error) {
        logger_1.logger.error('Update voice preferences error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update voice preferences',
        });
    }
}));
// ===== NEW COMPREHENSIVE VOICE SYSTEM ROUTES =====
// Simple validation middleware
const validateVoiceCommand = (req, res, next) => {
    const { command, confidence, intent } = req.body;
    if (!command ||
        typeof command !== 'string' ||
        command.length === 0 ||
        command.length > 500) {
        return res.status(400).json({
            success: false,
            message: 'Command must be a string between 1 and 500 characters',
        });
    }
    if (confidence !== undefined &&
        (typeof confidence !== 'number' || confidence < 0 || confidence > 1)) {
        return res.status(400).json({
            success: false,
            message: 'Confidence must be a number between 0 and 1',
        });
    }
    if (!intent || typeof intent !== 'object') {
        return res.status(400).json({
            success: false,
            message: 'Intent must be an object',
        });
    }
    next();
};
// Enhanced voice command processing with device fingerprinting
router.post('/v2/command', validateVoiceCommand, voice_controller_1.processCommand);
// Get voice capabilities for current device
router.get('/v2/capabilities', voice_controller_1.getCapabilities);
// Voice session management
router.post('/v2/session/start', voice_controller_1.startSession);
router.post('/v2/session/end', voice_controller_1.endSession);
// Voice analytics (authenticated)
router.get('/v2/analytics', auth_middleware_1.isAuthenticated, voice_controller_1.getAnalytics);
// Voice settings (authenticated)
router.put('/v2/settings', auth_middleware_1.isAuthenticated, (req, res, next) => {
    const { voiceSettings } = req.body;
    if (!voiceSettings || typeof voiceSettings !== 'object') {
        return res.status(400).json({
            success: false,
            message: 'Voice settings must be an object',
        });
    }
    if (typeof voiceSettings.enabled !== 'boolean') {
        return res.status(400).json({
            success: false,
            message: 'Voice settings enabled must be a boolean',
        });
    }
    next();
}, voice_controller_1.updateSettings);
// Voice commands help
router.get('/v2/commands/help', (req, res) => {
    const availableCommands = [
        {
            category: 'Navigation',
            commands: [
                'Go to home',
                'Navigate to dashboard',
                'Open products',
                'Show me cart',
                'Take me to settings',
            ],
        },
        {
            category: 'Form Interaction',
            commands: [
                'Fill email with [value]',
                'Enter [value] in [field]',
                'Set password to [value]',
            ],
        },
        {
            category: 'Button Actions',
            commands: [
                'Click submit',
                'Press login button',
                'Tap save',
                'Select confirm',
            ],
        },
        {
            category: 'Search',
            commands: ['Search for [query]', 'Find [item]', 'Look for [product]'],
        },
    ];
    res.status(200).json({
        success: true,
        commands: availableCommands,
        tips: [
            'Speak clearly and at a normal pace',
            'Use natural language - the system understands context',
            'If a command fails, try rephrasing it',
            'Say "help" anytime for assistance',
        ],
    });
});
// Health check
router.get('/v2/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Voice service is healthy',
        timestamp: new Date().toISOString(),
        version: '2.0.0',
    });
});
// Voice dashboard data
router.get('/v2/dashboard', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
        const securityMetrics = (0, deviceInfo_utility_1.analyzeSecurityRisk)(deviceInfo);
        // Get voice analytics (mock data for now)
        const analytics = {
            totalCommands: Math.floor(Math.random() * 100) + 50,
            successRate: 0.85 + Math.random() * 0.1,
            averageConfidence: 0.75 + Math.random() * 0.2,
            mostUsedCommands: [
                'go to dashboard',
                'search for products',
                'add to cart',
                'navigate to settings',
                'help',
            ],
            deviceUsage: {
                desktop: 65,
                mobile: 35,
            },
            lastUsed: new Date(),
        };
        // Get voice capabilities
        const capabilities = {
            hasWebSpeechAPI: true,
            supportedLanguages: ['en-US', 'en-GB', 'es-ES', 'fr-FR', 'de-DE'],
            browserSupport: ((_b = deviceInfo.browser) === null || _b === void 0 ? void 0 : _b.name) || 'unknown',
            deviceType: deviceInfo.deviceType,
        };
        // Get current voice settings
        const user = yield user_model_1.User.findById(userId);
        const voiceSettings = ((_c = user === null || user === void 0 ? void 0 : user.securityProfile) === null || _c === void 0 ? void 0 : _c.voiceSettings) || {
            enabled: true,
            language: 'en-US',
            confidenceThreshold: 0.7,
            voiceFeedback: true,
            continuous: true,
        };
        res.status(200).json({
            success: true,
            data: {
                analytics,
                capabilities,
                settings: voiceSettings,
                security: {
                    riskScore: securityMetrics.riskScore,
                    deviceTrustScore: securityMetrics.deviceTrustScore,
                    isVoiceEnabled: securityMetrics.riskScore < 70,
                },
                deviceInfo: {
                    deviceType: deviceInfo.deviceType,
                    platform: deviceInfo.platform,
                    browser: (_d = deviceInfo.browser) === null || _d === void 0 ? void 0 : _d.name,
                },
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Voice dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get voice dashboard data',
        });
    }
}));
// Voice system status
router.get('/v2/status', (req, res) => {
    const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
    const securityMetrics = (0, deviceInfo_utility_1.analyzeSecurityRisk)(deviceInfo);
    res.status(200).json({
        success: true,
        status: {
            serviceHealth: 'healthy',
            voiceEnabled: securityMetrics.riskScore < 70,
            browserSupported: ['chrome', 'edge', 'safari'].some((b) => deviceInfo.userAgent.toLowerCase().includes(b)),
            deviceType: deviceInfo.deviceType,
            riskLevel: securityMetrics.riskScore > 50 ? 'medium' : 'low',
            timestamp: new Date().toISOString(),
        },
    });
});
exports.default = router;
