import { logger } from '../../utils/logger';
import { DeviceInfo, SecurityMetrics } from './deviceInfo.utility';

export interface AuthenticationLogEntry {
  // Authentication details
  userId?: string;
  authMethod: 'facial' | 'password' | 'token' | 'other';
  authService?: 'balanced' | 'optimized' | 'ultrafast' | 'original' | 'ml';
  success: boolean;
  failureReason?: string;
  confidence?: number;
  
  // Device information
  deviceFingerprint: string;
  deviceInfo: {
    deviceType?: string;
    platform?: string;
    browser?: string;
    ipAddress: string;
    userAgent: string;
  };
  
  // Request information
  requestId: string;
  
  // Security metrics
  securityMetrics?: SecurityMetrics;
  riskScore?: number;
  
  // Performance metrics
  processingTime?: number;
  
  // Session information
  sessionId?: string;
  
  // Additional context
  endpoint: string;
  httpMethod: string;
  responseStatus: number;
  
  // Timestamps
  timestamp: Date;
}

/**
 * Log authentication attempt to file system
 */
export function logAuthenticationAttempt(
  userId: string | undefined,
  deviceInfo: DeviceInfo,
  securityMetrics: SecurityMetrics | undefined,
  success: boolean,
  confidence: number,
  processingTime: number,
  authService: string,
  endpoint: string,
  httpMethod: string = 'POST',
  responseStatus: number = success ? 200 : 401,
  failureReason?: string,
  sessionId?: string
): void {
  const logEntry: AuthenticationLogEntry = {
    // Authentication details
    userId,
    authMethod: 'facial',
    authService: authService as any,
    success,
    failureReason,
    confidence,
    
    // Device information
    deviceFingerprint: deviceInfo.deviceFingerprint,
    deviceInfo: {
      deviceType: deviceInfo.deviceType,
      platform: deviceInfo.platform,
      browser: deviceInfo.browser?.name,
      ipAddress: deviceInfo.ipAddress,
      userAgent: deviceInfo.userAgent,
    },
    
    // Request information
    requestId: deviceInfo.requestId,
    
    // Security metrics
    securityMetrics,
    riskScore: securityMetrics?.riskScore,
    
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
      logger.warn('HIGH RISK Authentication Failure:', logEntry);
    } else {
      logger.info('Authentication Failure:', logEntry);
    }
  } else {
    if (securityMetrics && securityMetrics.riskScore > 50) {
      logger.warn('Authentication Success (Medium Risk):', logEntry);
    } else {
      logger.info('Authentication Success:', logEntry);
    }
  }
}

/**
 * Log device registration/enrollment
 */
export function logDeviceEnrollment(
  userId: string,
  deviceInfo: DeviceInfo,
  securityMetrics: SecurityMetrics | undefined,
  success: boolean,
  processingTime: number,
  authService: string,
  failureReason?: string
): void {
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
      browser: deviceInfo.browser?.name,
      ipAddress: deviceInfo.ipAddress,
      userAgent: deviceInfo.userAgent,
    },
    securityMetrics,
    processingTime,
    timestamp: deviceInfo.timestamp,
  };

  if (success) {
    logger.info('Device Enrollment Success:', logEntry);
  } else {
    logger.error('Device Enrollment Failure:', logEntry);
  }
}

/**
 * Log security events
 */
export function logSecurityEvent(
  eventType: 'high_risk_attempt' | 'blocked_device' | 'suspicious_activity' | 'multiple_failures',
  deviceInfo: DeviceInfo,
  securityMetrics: SecurityMetrics,
  userId?: string,
  additionalContext?: any
): void {
  const logEntry = {
    event: 'security_event',
    eventType,
    userId,
    deviceFingerprint: deviceInfo.deviceFingerprint,
    deviceInfo: {
      deviceType: deviceInfo.deviceType,
      platform: deviceInfo.platform,
      browser: deviceInfo.browser?.name,
      ipAddress: deviceInfo.ipAddress,
      userAgent: deviceInfo.userAgent,
    },
    securityMetrics,
    additionalContext,
    timestamp: deviceInfo.timestamp,
  };

  logger.warn('Security Event:', logEntry);
}

/**
 * Log performance metrics
 */
export function logPerformanceMetrics(
  operation: string,
  processingTime: number,
  deviceInfo: DeviceInfo,
  success: boolean,
  additionalMetrics?: any
): void {
  const logEntry = {
    event: 'performance_metrics',
    operation,
    processingTime,
    success,
    deviceFingerprint: deviceInfo.deviceFingerprint,
    deviceType: deviceInfo.deviceType,
    platform: deviceInfo.platform,
    browser: deviceInfo.browser?.name,
    additionalMetrics,
    timestamp: deviceInfo.timestamp,
  };

  // Log performance issues as warnings
  if (processingTime > 5000) { // > 5 seconds
    logger.warn('Slow Performance:', logEntry);
  } else {
    logger.info('Performance Metrics:', logEntry);
  }
}

/**
 * Create structured log context for authentication events
 */
export function createAuthLogContext(
  deviceInfo: DeviceInfo,
  securityMetrics?: SecurityMetrics,
  userId?: string,
  additionalContext?: any
): object {
  return {
    requestId: deviceInfo.requestId,
    userId,
    deviceFingerprint: deviceInfo.deviceFingerprint,
    ipAddress: deviceInfo.ipAddress,
    userAgent: deviceInfo.userAgent,
    deviceType: deviceInfo.deviceType,
    platform: deviceInfo.platform,
    browser: deviceInfo.browser?.name,
    riskScore: securityMetrics?.riskScore,
    deviceTrustScore: securityMetrics?.deviceTrustScore,
    riskFactors: securityMetrics?.riskFactors,
    timestamp: deviceInfo.timestamp,
    ...additionalContext,
  };
}
