import { logger } from '../../utils/logger';
import { DeviceInfo, SecurityMetrics } from './deviceInfo.utility';

export interface VoiceLogEntry {
  // Command details
  userId?: string;
  deviceFingerprint: string;
  command: string;
  intent: {
    action: string;
    target?: string;
    parameters?: Record<string, any>;
    route?: string;
  };
  
  // Execution details
  success: boolean;
  confidence: number;
  processingTime: number;
  responseTime?: number;
  
  // Security context
  securityContext: {
    riskScore: number;
    deviceTrustScore: number;
    isVoiceEnabled: boolean;
    riskFactors: string[];
  };
  
  // Request context
  requestId: string;
  sessionId?: string;
  ipAddress: string;
  userAgent: string;
  
  // Voice-specific data
  voiceData: {
    transcript: string;
    alternativeTranscripts?: string[];
    recognitionEngine: string;
    audioQuality?: 'low' | 'medium' | 'high';
    noiseLevel?: number;
    speechRate?: number;
    language: string;
  };
  
  // Error details (if any)
  error?: {
    code: string;
    message: string;
    stack?: string;
  };
  
  // Performance metrics
  performance: {
    recognitionTime: number;
    processingTime: number;
    totalTime: number;
    memoryUsage?: number;
  };
  
  // Timestamps
  timestamp: Date;
  createdAt: Date;
}

export interface VoiceSecurityEvent {
  eventType: 'suspicious_command' | 'high_risk_user' | 'repeated_failures' | 'unauthorized_access';
  userId?: string;
  deviceFingerprint: string;
  command?: string;
  riskScore: number;
  riskFactors: string[];
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  additionalContext?: Record<string, any>;
}

export interface VoicePerformanceMetrics {
  userId?: string;
  deviceFingerprint: string;
  operation: string;
  duration: number;
  success: boolean;
  errorRate: number;
  throughput: number;
  timestamp: Date;
  deviceCapabilities: {
    hasMicrophone: boolean;
    hasWebSpeechAPI: boolean;
    audioQuality: string;
    browserSupport: string;
  };
}

/**
 * Log voice command execution with comprehensive details
 */
export function logVoiceCommand(
  userId: string | undefined,
  deviceInfo: DeviceInfo,
  securityMetrics: SecurityMetrics | undefined,
  command: string,
  intent: any,
  success: boolean,
  confidence: number,
  processingTime: number,
  voiceData: any,
  error?: any
): void {
  const logEntry: VoiceLogEntry = {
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
      riskScore: securityMetrics?.riskScore || 0,
      deviceTrustScore: securityMetrics?.deviceTrustScore || 50,
      isVoiceEnabled: true,
      riskFactors: securityMetrics?.riskFactors || [],
    },
    
    // Request context
    requestId: deviceInfo.requestId,
    ipAddress: deviceInfo.ipAddress,
    userAgent: deviceInfo.userAgent,
    
    // Voice-specific data
    voiceData: {
      transcript: command,
      recognitionEngine: 'Web Speech API',
      language: 'en-US',
      ...voiceData,
    },
    
    // Error details
    error: error ? {
      code: error.code || 'UNKNOWN_ERROR',
      message: error.message || 'Unknown error occurred',
      stack: error.stack,
    } : undefined,
    
    // Performance metrics
    performance: {
      recognitionTime: voiceData?.recognitionTime || 0,
      processingTime,
      totalTime: processingTime + (voiceData?.recognitionTime || 0),
    },
    
    // Timestamps
    timestamp: deviceInfo.timestamp,
    createdAt: new Date(),
  };

  // Log with appropriate level based on success and risk
  if (!success) {
    if (securityMetrics && securityMetrics.riskScore > 70) {
      logger.warn('HIGH RISK Voice Command Failure:', logEntry);
    } else {
      logger.info('Voice Command Failure:', logEntry);
    }
  } else {
    if (securityMetrics && securityMetrics.riskScore > 50) {
      logger.warn('Voice Command Success (Medium Risk):', logEntry);
    } else {
      logger.info('Voice Command Success:', logEntry);
    }
  }
}

/**
 * Log voice security events
 */
export function logVoiceSecurityEvent(
  eventType: VoiceSecurityEvent['eventType'],
  deviceInfo: DeviceInfo,
  securityMetrics: SecurityMetrics,
  userId?: string,
  command?: string,
  additionalContext?: Record<string, any>
): void {
  const securityEvent: VoiceSecurityEvent = {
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

  logger.warn('Voice Security Event:', securityEvent);
}

/**
 * Log voice performance metrics
 */
export function logVoicePerformanceMetrics(
  operation: string,
  duration: number,
  success: boolean,
  deviceInfo: DeviceInfo,
  userId?: string,
  additionalMetrics?: any
): void {
  const performanceMetrics: VoicePerformanceMetrics = {
    userId,
    deviceFingerprint: deviceInfo.deviceFingerprint,
    operation,
    duration,
    success,
    errorRate: success ? 0 : 1,
    throughput: 1 / (duration / 1000), // commands per second
    timestamp: deviceInfo.timestamp,
    deviceCapabilities: {
      hasMicrophone: true, // Assume true if voice command was attempted
      hasWebSpeechAPI: true,
      audioQuality: 'medium',
      browserSupport: deviceInfo.browser?.name || 'unknown',
      ...additionalMetrics?.deviceCapabilities,
    },
  };

  // Log performance issues as warnings
  if (duration > 5000) { // > 5 seconds
    logger.warn('Slow Voice Performance:', performanceMetrics);
  } else {
    logger.info('Voice Performance Metrics:', performanceMetrics);
  }
}

/**
 * Log voice session events
 */
export function logVoiceSessionEvent(
  eventType: 'session_start' | 'session_end' | 'session_timeout',
  deviceInfo: DeviceInfo,
  userId?: string,
  sessionData?: any
): void {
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

  logger.info('Voice Session Event:', sessionEvent);
}

/**
 * Log voice capability detection
 */
export function logVoiceCapabilityDetection(
  deviceInfo: DeviceInfo,
  capabilities: any,
  userId?: string
): void {
  const capabilityEvent = {
    event: 'voice_capability_detection',
    userId,
    deviceFingerprint: deviceInfo.deviceFingerprint,
    ipAddress: deviceInfo.ipAddress,
    userAgent: deviceInfo.userAgent,
    capabilities: {
      hasMicrophone: capabilities.hasMicrophone,
      hasWebSpeechAPI: capabilities.hasWebSpeechAPI,
      supportedLanguages: capabilities.supportedLanguages,
      audioQuality: capabilities.audioQuality,
      browserSupport: capabilities.browserSupport,
      ...capabilities,
    },
    timestamp: deviceInfo.timestamp,
  };

  logger.info('Voice Capability Detection:', capabilityEvent);
}

/**
 * Create structured log context for voice events
 */
export function createVoiceLogContext(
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

/**
 * Log voice command analytics for business intelligence
 */
export function logVoiceAnalytics(
  command: string,
  intent: any,
  success: boolean,
  deviceInfo: DeviceInfo,
  userId?: string
): void {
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
      browser: deviceInfo.browser?.name,
    },
    timestamp: deviceInfo.timestamp,
  };

  logger.info('Voice Analytics:', analyticsEvent);
}

/**
 * Log voice accessibility events
 */
export function logVoiceAccessibilityEvent(
  eventType: 'voice_enabled' | 'voice_disabled' | 'accessibility_feature_used',
  deviceInfo: DeviceInfo,
  userId?: string,
  accessibilityData?: any
): void {
  const accessibilityEvent = {
    event: 'voice_accessibility',
    eventType,
    userId,
    deviceFingerprint: deviceInfo.deviceFingerprint,
    accessibilityData,
    timestamp: deviceInfo.timestamp,
  };

  logger.info('Voice Accessibility Event:', accessibilityEvent);
}

/**
 * Batch log multiple voice events for performance
 */
export function batchLogVoiceEvents(events: any[]): void {
  const batchEvent = {
    event: 'voice_batch_log',
    eventCount: events.length,
    events,
    timestamp: new Date(),
  };

  logger.info('Voice Batch Log:', batchEvent);
}
