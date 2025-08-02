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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSettings = exports.getAnalytics = exports.endSession = exports.startSession = exports.getCapabilities = exports.processCommand = exports.VoiceController = void 0;
const logger_1 = require("../../utils/logger");
const user_model_1 = require("../models/user.model");
const deviceInfo_schema_1 = require("../../database/schemas/deviceInfo.schema");
const deviceInfo_utility_1 = require("../utilities/deviceInfo.utility");
const voiceLogger_utility_1 = require("../utilities/voiceLogger.utility");
class VoiceController {
    /**
     * Execute voice command (private method)
     */
    static executeVoiceCommand(command, intent, confidence, userId, deviceInfo, securityMetrics) {
        return __awaiter(this, void 0, void 0, function* () {
            var _b, _c;
            try {
                // This is where you would implement your command processing logic
                // For now, we'll return a mock response based on the intent
                if (confidence < 0.7) {
                    return {
                        success: false,
                        message: 'Low confidence in voice recognition',
                        feedback: {
                            type: 'error',
                            message: 'Please speak more clearly and try again',
                            shouldSpeak: true,
                        },
                    };
                }
                // Mock command processing
                switch (intent === null || intent === void 0 ? void 0 : intent.action) {
                    case 'navigate':
                        return {
                            success: true,
                            message: `Navigation to ${intent.target} processed`,
                            action: intent,
                            feedback: {
                                type: 'success',
                                message: `Navigating to ${intent.target}`,
                                shouldSpeak: true,
                            },
                        };
                    case 'search':
                        return {
                            success: true,
                            message: `Search for "${(_b = intent.parameters) === null || _b === void 0 ? void 0 : _b.query}" processed`,
                            action: intent,
                            feedback: {
                                type: 'success',
                                message: `Searching for ${(_c = intent.parameters) === null || _c === void 0 ? void 0 : _c.query}`,
                                shouldSpeak: true,
                            },
                        };
                    default:
                        return {
                            success: false,
                            message: 'Unknown command action',
                            feedback: {
                                type: 'error',
                                message: "I didn't understand that command",
                                shouldSpeak: true,
                            },
                        };
                }
            }
            catch (error) {
                return {
                    success: false,
                    message: 'Command execution failed',
                    error: error instanceof Error ? error.message : 'Unknown error',
                    feedback: {
                        type: 'error',
                        message: 'Sorry, there was an error processing your command',
                        shouldSpeak: true,
                    },
                };
            }
        });
    }
    /**
     * Analyze device capabilities for voice
     */
    static analyzeDeviceCapabilities(deviceInfo) {
        var _b, _c;
        const userAgent = deviceInfo.userAgent.toLowerCase();
        const browser = ((_c = (_b = deviceInfo.browser) === null || _b === void 0 ? void 0 : _b.name) === null || _c === void 0 ? void 0 : _c.toLowerCase()) || '';
        return {
            hasMicrophone: true, // Assume true if request is made
            hasWebSpeechAPI: this.checkWebSpeechAPISupport(userAgent, browser),
            supportedLanguages: ['en-US', 'en-GB', 'es-ES', 'fr-FR', 'de-DE'],
            audioQuality: this.estimateAudioQuality(deviceInfo),
            browserSupport: this.getBrowserSupportLevel(browser),
            recommendedSettings: {
                continuous: true,
                interimResults: true,
                maxAlternatives: 3,
            },
        };
    }
    /**
     * Check Web Speech API support
     */
    static checkWebSpeechAPISupport(userAgent, browser) {
        // Chrome, Edge, Safari support Web Speech API
        return ['chrome', 'edge', 'safari'].some((b) => browser.includes(b));
    }
    /**
     * Estimate audio quality based on device
     */
    static estimateAudioQuality(deviceInfo) {
        if (deviceInfo.deviceType === 'mobile')
            return 'medium';
        if (deviceInfo.deviceType === 'desktop')
            return 'high';
        return 'medium';
    }
    /**
     * Get browser support level
     */
    static getBrowserSupportLevel(browser) {
        if (['chrome', 'edge'].some((b) => browser.includes(b)))
            return 'full';
        if (['safari', 'firefox'].some((b) => browser.includes(b)))
            return 'partial';
        return 'none';
    }
    /**
     * Get recommended voice configuration
     */
    static getRecommendedVoiceConfig(capabilities, securityMetrics, deviceInfo) {
        return {
            isEnabled: capabilities.hasWebSpeechAPI && securityMetrics.riskScore < 50,
            language: 'en-US',
            continuous: true,
            interimResults: capabilities.browserSupport === 'full',
            maxAlternatives: 3,
            confidenceThreshold: securityMetrics.riskScore > 30 ? 0.8 : 0.7,
            voiceFeedback: true,
            hotwordActivation: deviceInfo.deviceType === 'desktop',
        };
    }
    /**
     * Get security level based on risk score
     */
    static getSecurityLevel(riskScore) {
        if (riskScore < 30)
            return 'low';
        if (riskScore < 70)
            return 'medium';
        return 'high';
    }
    /**
     * Update device voice usage statistics
     */
    static updateDeviceVoiceUsage(deviceInfo, securityMetrics, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const device = yield deviceInfo_schema_1.DeviceInfoModel.findOne({
                    deviceFingerprint: deviceInfo.deviceFingerprint,
                });
                if (device) {
                    device.lastSeen = new Date();
                    device.totalRequests += 1;
                    // Add voice-specific tracking using the existing fields
                    // We'll use the existing successfulAuths and failedAuths fields
                    // and add a comment in the device schema for voice usage tracking
                    yield device.save();
                }
            }
            catch (error) {
                logger_1.logger.error('Failed to update device voice usage:', error);
            }
        });
    }
}
exports.VoiceController = VoiceController;
_a = VoiceController;
/**
 * Process voice command
 */
VoiceController.processCommand = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b, _c;
    const startTime = Date.now();
    try {
        const { command, confidence, intent, voiceData } = req.body;
        if (!command || typeof command !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Voice command is required',
            });
        }
        // Extract device information
        const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
        const securityMetrics = (0, deviceInfo_utility_1.analyzeSecurityRisk)(deviceInfo);
        // Get user if authenticated
        const userId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
        let user = null;
        if (userId) {
            user = yield user_model_1.User.findById(userId);
        }
        // Security validation
        if (securityMetrics.riskScore > 80) {
            (0, voiceLogger_utility_1.logVoiceSecurityEvent)('high_risk_user', deviceInfo, securityMetrics, userId, command);
            return res.status(403).json({
                success: false,
                message: 'Voice command blocked due to security concerns',
                securityWarning: 'High risk score detected',
            });
        }
        // Process the command (this would integrate with your command processing logic)
        const processingResult = yield _a.executeVoiceCommand(command, intent, confidence, userId, deviceInfo, securityMetrics);
        const processingTime = Date.now() - startTime;
        // Log the command
        (0, voiceLogger_utility_1.logVoiceCommand)(userId, deviceInfo, securityMetrics, command, intent, processingResult.success, confidence, processingTime, voiceData, processingResult.error);
        // Log analytics
        (0, voiceLogger_utility_1.logVoiceAnalytics)(command, intent, processingResult.success, deviceInfo, userId);
        // Update device information
        yield _a.updateDeviceVoiceUsage(deviceInfo, securityMetrics, userId);
        res.status(processingResult.success ? 200 : 400).json({
            success: processingResult.success,
            message: processingResult.message,
            action: processingResult.action,
            feedback: processingResult.feedback,
            processingTime,
            deviceSummary: {
                deviceType: deviceInfo.deviceType,
                platform: deviceInfo.platform,
                browser: (_c = deviceInfo.browser) === null || _c === void 0 ? void 0 : _c.name,
                riskScore: securityMetrics.riskScore,
            },
        });
    }
    catch (error) {
        const processingTime = Date.now() - startTime;
        logger_1.logger.error('Voice command processing error:', {
            error: error instanceof Error ? error.message : 'Unknown error',
            processingTime,
            deviceInfo: (0, deviceInfo_utility_1.formatDeviceInfoForLogging)((0, deviceInfo_utility_1.extractDeviceInfo)(req)),
        });
        res.status(500).json({
            success: false,
            message: 'Internal server error during voice command processing',
        });
    }
});
/**
 * Get voice capabilities for the current device
 */
VoiceController.getCapabilities = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b, _c;
    try {
        const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
        const securityMetrics = (0, deviceInfo_utility_1.analyzeSecurityRisk)(deviceInfo);
        const userId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
        // Determine device capabilities based on user agent and device info
        const capabilities = _a.analyzeDeviceCapabilities(deviceInfo);
        // Log capability detection
        (0, voiceLogger_utility_1.logVoiceCapabilityDetection)(deviceInfo, capabilities, userId);
        // Determine recommended configuration
        const recommendedConfig = _a.getRecommendedVoiceConfig(capabilities, securityMetrics, deviceInfo);
        res.status(200).json({
            success: true,
            capabilities,
            recommendedConfig,
            securityLevel: _a.getSecurityLevel(securityMetrics.riskScore),
            deviceSummary: {
                deviceType: deviceInfo.deviceType,
                platform: deviceInfo.platform,
                browser: (_c = deviceInfo.browser) === null || _c === void 0 ? void 0 : _c.name,
            },
        });
    }
    catch (error) {
        logger_1.logger.error('Voice capabilities check error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check voice capabilities',
        });
    }
});
/**
 * Start voice session
 */
VoiceController.startSession = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    try {
        const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
        const securityMetrics = (0, deviceInfo_utility_1.analyzeSecurityRisk)(deviceInfo);
        const userId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
        // Security check
        if (securityMetrics.riskScore > 70) {
            return res.status(403).json({
                success: false,
                message: 'Voice session blocked due to security concerns',
            });
        }
        // Generate session ID
        const sessionId = `voice_session_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`;
        // Log session start
        (0, voiceLogger_utility_1.logVoiceSessionEvent)('session_start', deviceInfo, userId, { sessionId });
        res.status(200).json({
            success: true,
            sessionId,
            message: 'Voice session started',
            expiresIn: 30 * 60 * 1000, // 30 minutes
        });
    }
    catch (error) {
        logger_1.logger.error('Voice session start error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start voice session',
        });
    }
});
/**
 * End voice session
 */
VoiceController.endSession = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    try {
        const { sessionId } = req.body;
        const deviceInfo = (0, deviceInfo_utility_1.extractDeviceInfo)(req);
        const userId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
        // Log session end
        (0, voiceLogger_utility_1.logVoiceSessionEvent)('session_end', deviceInfo, userId, { sessionId });
        res.status(200).json({
            success: true,
            message: 'Voice session ended',
        });
    }
    catch (error) {
        logger_1.logger.error('Voice session end error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to end voice session',
        });
    }
});
/**
 * Get voice usage analytics
 */
VoiceController.getAnalytics = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    try {
        const userId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
        const { timeframe = '7d' } = req.query;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
            });
        }
        // This would typically query your analytics database
        // For now, we'll return mock data
        const analytics = {
            totalCommands: 0,
            successRate: 0,
            averageConfidence: 0,
            mostUsedCommands: [],
            deviceUsage: {},
            timeframe,
        };
        res.status(200).json({
            success: true,
            analytics,
        });
    }
    catch (error) {
        logger_1.logger.error('Voice analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get voice analytics',
        });
    }
});
/**
 * Update voice settings for user
 */
VoiceController.updateSettings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _b;
    try {
        const userId = (_b = req.user) === null || _b === void 0 ? void 0 : _b.id;
        const { voiceSettings } = req.body;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
            });
        }
        const user = yield user_model_1.User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }
        // Update voice settings in user profile
        if (!user.securityProfile) {
            user.securityProfile = {
                twoFactorEnabled: false,
                deviceTrustRequired: false,
                allowNewDevices: true,
                maxDevices: 5,
                suspiciousActivityCount: 0,
            };
        }
        // Add voice-specific settings
        user.securityProfile = Object.assign(Object.assign({}, user.securityProfile), { voiceEnabled: voiceSettings.enabled, voiceConfidenceThreshold: voiceSettings.confidenceThreshold, voiceFeedbackEnabled: voiceSettings.feedbackEnabled, voiceLanguage: voiceSettings.language });
        yield user.save();
        res.status(200).json({
            success: true,
            message: 'Voice settings updated successfully',
            settings: voiceSettings,
        });
    }
    catch (error) {
        logger_1.logger.error('Voice settings update error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update voice settings',
        });
    }
});
exports.default = VoiceController;
// Export individual methods for route binding
exports.processCommand = VoiceController.processCommand, exports.getCapabilities = VoiceController.getCapabilities, exports.startSession = VoiceController.startSession, exports.endSession = VoiceController.endSession, exports.getAnalytics = VoiceController.getAnalytics, exports.updateSettings = VoiceController.updateSettings;
