"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logVoiceCommand = logVoiceCommand;
exports.logVoiceSecurityEvent = logVoiceSecurityEvent;
exports.logVoicePerformanceMetrics = logVoicePerformanceMetrics;
exports.logVoiceSessionEvent = logVoiceSessionEvent;
exports.logVoiceCapabilityDetection = logVoiceCapabilityDetection;
exports.createVoiceLogContext = createVoiceLogContext;
exports.logVoiceAnalytics = logVoiceAnalytics;
exports.logVoiceAccessibilityEvent = logVoiceAccessibilityEvent;
exports.batchLogVoiceEvents = batchLogVoiceEvents;
const logger_1 = require("../../utils/logger");
/**
 * Log voice command execution with comprehensive details
 */
function logVoiceCommand(userId, deviceInfo, securityMetrics, command, intent, success, confidence, processingTime, voiceData, error) {
    const logEntry = {
        // Command details
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        command,
        intent,
        // Execution details
        success,
        confidence,
        processingTime,
        // Security context
        securityContext: {
            riskScore: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore) || 0,
            deviceTrustScore: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.deviceTrustScore) || 50,
            isVoiceEnabled: true,
            riskFactors: (securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskFactors) || [],
        },
        // Request context
        requestId: deviceInfo.requestId,
        ipAddress: deviceInfo.ipAddress,
        userAgent: deviceInfo.userAgent,
        // Voice-specific data
        voiceData: Object.assign({ transcript: command, recognitionEngine: 'Web Speech API', language: 'en-US' }, voiceData),
        // Error details
        error: error ? {
            code: error.code || 'UNKNOWN_ERROR',
            message: error.message || 'Unknown error occurred',
            stack: error.stack,
        } : undefined,
        // Performance metrics
        performance: {
            recognitionTime: (voiceData === null || voiceData === void 0 ? void 0 : voiceData.recognitionTime) || 0,
            processingTime,
            totalTime: processingTime + ((voiceData === null || voiceData === void 0 ? void 0 : voiceData.recognitionTime) || 0),
        },
        // Timestamps
        timestamp: deviceInfo.timestamp,
        createdAt: new Date(),
    };
    // Log with appropriate level based on success and risk
    if (!success) {
        if (securityMetrics && securityMetrics.riskScore > 70) {
            logger_1.logger.warn('HIGH RISK Voice Command Failure:', logEntry);
        }
        else {
            logger_1.logger.info('Voice Command Failure:', logEntry);
        }
    }
    else {
        if (securityMetrics && securityMetrics.riskScore > 50) {
            logger_1.logger.warn('Voice Command Success (Medium Risk):', logEntry);
        }
        else {
            logger_1.logger.info('Voice Command Success:', logEntry);
        }
    }
}
/**
 * Log voice security events
 */
function logVoiceSecurityEvent(eventType, deviceInfo, securityMetrics, userId, command, additionalContext) {
    const securityEvent = {
        eventType,
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        command,
        riskScore: securityMetrics.riskScore,
        riskFactors: securityMetrics.riskFactors,
        ipAddress: deviceInfo.ipAddress,
        userAgent: deviceInfo.userAgent,
        timestamp: deviceInfo.timestamp,
        additionalContext,
    };
    logger_1.logger.warn('Voice Security Event:', securityEvent);
}
/**
 * Log voice performance metrics
 */
function logVoicePerformanceMetrics(operation, duration, success, deviceInfo, userId, additionalMetrics) {
    var _a;
    const performanceMetrics = {
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        operation,
        duration,
        success,
        errorRate: success ? 0 : 1,
        throughput: 1 / (duration / 1000), // commands per second
        timestamp: deviceInfo.timestamp,
        deviceCapabilities: Object.assign({ hasMicrophone: true, hasWebSpeechAPI: true, audioQuality: 'medium', browserSupport: ((_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name) || 'unknown' }, additionalMetrics === null || additionalMetrics === void 0 ? void 0 : additionalMetrics.deviceCapabilities),
    };
    // Log performance issues as warnings
    if (duration > 5000) { // > 5 seconds
        logger_1.logger.warn('Slow Voice Performance:', performanceMetrics);
    }
    else {
        logger_1.logger.info('Voice Performance Metrics:', performanceMetrics);
    }
}
/**
 * Log voice session events
 */
function logVoiceSessionEvent(eventType, deviceInfo, userId, sessionData) {
    const sessionEvent = {
        event: 'voice_session',
        eventType,
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        ipAddress: deviceInfo.ipAddress,
        userAgent: deviceInfo.userAgent,
        sessionData,
        timestamp: deviceInfo.timestamp,
    };
    logger_1.logger.info('Voice Session Event:', sessionEvent);
}
/**
 * Log voice capability detection
 */
function logVoiceCapabilityDetection(deviceInfo, capabilities, userId) {
    const capabilityEvent = {
        event: 'voice_capability_detection',
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        ipAddress: deviceInfo.ipAddress,
        userAgent: deviceInfo.userAgent,
        capabilities: Object.assign({ hasMicrophone: capabilities.hasMicrophone, hasWebSpeechAPI: capabilities.hasWebSpeechAPI, supportedLanguages: capabilities.supportedLanguages, audioQuality: capabilities.audioQuality, browserSupport: capabilities.browserSupport }, capabilities),
        timestamp: deviceInfo.timestamp,
    };
    logger_1.logger.info('Voice Capability Detection:', capabilityEvent);
}
/**
 * Create structured log context for voice events
 */
function createVoiceLogContext(deviceInfo, securityMetrics, userId, additionalContext) {
    var _a;
    return Object.assign({ requestId: deviceInfo.requestId, userId, deviceFingerprint: deviceInfo.deviceFingerprint, ipAddress: deviceInfo.ipAddress, userAgent: deviceInfo.userAgent, deviceType: deviceInfo.deviceType, platform: deviceInfo.platform, browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name, riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore, deviceTrustScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.deviceTrustScore, riskFactors: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskFactors, timestamp: deviceInfo.timestamp }, additionalContext);
}
/**
 * Log voice command analytics for business intelligence
 */
function logVoiceAnalytics(command, intent, success, deviceInfo, userId) {
    var _a;
    const analyticsEvent = {
        event: 'voice_analytics',
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        command: {
            text: command,
            intent: intent.action,
            target: intent.target,
            category: intent.action,
        },
        success,
        device: {
            type: deviceInfo.deviceType,
            platform: deviceInfo.platform,
            browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name,
        },
        timestamp: deviceInfo.timestamp,
    };
    logger_1.logger.info('Voice Analytics:', analyticsEvent);
}
/**
 * Log voice accessibility events
 */
function logVoiceAccessibilityEvent(eventType, deviceInfo, userId, accessibilityData) {
    const accessibilityEvent = {
        event: 'voice_accessibility',
        eventType,
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        accessibilityData,
        timestamp: deviceInfo.timestamp,
    };
    logger_1.logger.info('Voice Accessibility Event:', accessibilityEvent);
}
/**
 * Batch log multiple voice events for performance
 */
function batchLogVoiceEvents(events) {
    const batchEvent = {
        event: 'voice_batch_log',
        eventCount: events.length,
        events,
        timestamp: new Date(),
    };
    logger_1.logger.info('Voice Batch Log:', batchEvent);
}
