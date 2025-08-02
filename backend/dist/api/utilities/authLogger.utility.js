"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logAuthenticationAttempt = logAuthenticationAttempt;
exports.logDeviceEnrollment = logDeviceEnrollment;
exports.logSecurityEvent = logSecurityEvent;
exports.logPerformanceMetrics = logPerformanceMetrics;
exports.createAuthLogContext = createAuthLogContext;
const logger_1 = require("../../utils/logger");
/**
 * Log authentication attempt to file system
 */
function logAuthenticationAttempt(userId, deviceInfo, securityMetrics, success, confidence, processingTime, authService, endpoint, httpMethod = 'POST', responseStatus = success ? 200 : 401, failureReason, sessionId) {
    var _a;
    const logEntry = {
        // Authentication details
        userId,
        authMethod: 'facial',
        authService: authService,
        success,
        failureReason,
        confidence,
        // Device information
        deviceFingerprint: deviceInfo.deviceFingerprint,
        deviceInfo: {
            deviceType: deviceInfo.deviceType,
            platform: deviceInfo.platform,
            browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name,
            ipAddress: deviceInfo.ipAddress,
            userAgent: deviceInfo.userAgent,
        },
        // Request information
        requestId: deviceInfo.requestId,
        // Security metrics
        securityMetrics,
        riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore,
        // Performance metrics
        processingTime,
        // Session information
        sessionId,
        // Additional context
        endpoint,
        httpMethod,
        responseStatus,
        // Timestamps
        timestamp: deviceInfo.timestamp,
    };
    // Log with appropriate level based on success and risk
    if (!success) {
        if (securityMetrics && securityMetrics.riskScore > 70) {
            logger_1.logger.warn('HIGH RISK Authentication Failure:', logEntry);
        }
        else {
            logger_1.logger.info('Authentication Failure:', logEntry);
        }
    }
    else {
        if (securityMetrics && securityMetrics.riskScore > 50) {
            logger_1.logger.warn('Authentication Success (Medium Risk):', logEntry);
        }
        else {
            logger_1.logger.info('Authentication Success:', logEntry);
        }
    }
}
/**
 * Log device registration/enrollment
 */
function logDeviceEnrollment(userId, deviceInfo, securityMetrics, success, processingTime, authService, failureReason) {
    var _a;
    const logEntry = {
        event: 'device_enrollment',
        userId,
        authService,
        success,
        failureReason,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        deviceInfo: {
            deviceType: deviceInfo.deviceType,
            platform: deviceInfo.platform,
            browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name,
            ipAddress: deviceInfo.ipAddress,
            userAgent: deviceInfo.userAgent,
        },
        securityMetrics,
        processingTime,
        timestamp: deviceInfo.timestamp,
    };
    if (success) {
        logger_1.logger.info('Device Enrollment Success:', logEntry);
    }
    else {
        logger_1.logger.error('Device Enrollment Failure:', logEntry);
    }
}
/**
 * Log security events
 */
function logSecurityEvent(eventType, deviceInfo, securityMetrics, userId, additionalContext) {
    var _a;
    const logEntry = {
        event: 'security_event',
        eventType,
        userId,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        deviceInfo: {
            deviceType: deviceInfo.deviceType,
            platform: deviceInfo.platform,
            browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name,
            ipAddress: deviceInfo.ipAddress,
            userAgent: deviceInfo.userAgent,
        },
        securityMetrics,
        additionalContext,
        timestamp: deviceInfo.timestamp,
    };
    logger_1.logger.warn('Security Event:', logEntry);
}
/**
 * Log performance metrics
 */
function logPerformanceMetrics(operation, processingTime, deviceInfo, success, additionalMetrics) {
    var _a;
    const logEntry = {
        event: 'performance_metrics',
        operation,
        processingTime,
        success,
        deviceFingerprint: deviceInfo.deviceFingerprint,
        deviceType: deviceInfo.deviceType,
        platform: deviceInfo.platform,
        browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name,
        additionalMetrics,
        timestamp: deviceInfo.timestamp,
    };
    // Log performance issues as warnings
    if (processingTime > 5000) { // > 5 seconds
        logger_1.logger.warn('Slow Performance:', logEntry);
    }
    else {
        logger_1.logger.info('Performance Metrics:', logEntry);
    }
}
/**
 * Create structured log context for authentication events
 */
function createAuthLogContext(deviceInfo, securityMetrics, userId, additionalContext) {
    var _a;
    return Object.assign({ requestId: deviceInfo.requestId, userId, deviceFingerprint: deviceInfo.deviceFingerprint, ipAddress: deviceInfo.ipAddress, userAgent: deviceInfo.userAgent, deviceType: deviceInfo.deviceType, platform: deviceInfo.platform, browser: (_a = deviceInfo.browser) === null || _a === void 0 ? void 0 : _a.name, riskScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskScore, deviceTrustScore: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.deviceTrustScore, riskFactors: securityMetrics === null || securityMetrics === void 0 ? void 0 : securityMetrics.riskFactors, timestamp: deviceInfo.timestamp }, additionalContext);
}
