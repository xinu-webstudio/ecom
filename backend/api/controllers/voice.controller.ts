import { Request, Response } from 'express';
import { logger } from '../../utils/logger';
import { User } from '../models/user.model';
import { DeviceInfoModel } from '../../database/schemas/deviceInfo.schema';
import {
  extractDeviceInfo,
  analyzeSecurityRisk,
  formatDeviceInfoForLogging,
} from '../utilities/deviceInfo.utility';
import {
  logVoiceCommand,
  logVoiceSecurityEvent,
  logVoicePerformanceMetrics,
  logVoiceSessionEvent,
  logVoiceCapabilityDetection,
  logVoiceAnalytics,
  createVoiceLogContext,
} from '../utilities/voiceLogger.utility';

export class VoiceController {
  /**
   * Process voice command
   */
  static processCommand = async (req: Request, res: Response) => {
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
      const deviceInfo = extractDeviceInfo(req);
      const securityMetrics = analyzeSecurityRisk(deviceInfo);

      // Get user if authenticated
      const userId = req.user?.id;
      let user = null;
      if (userId) {
        user = await User.findById(userId);
      }

      // Security validation
      if (securityMetrics.riskScore > 80) {
        logVoiceSecurityEvent(
          'high_risk_user',
          deviceInfo,
          securityMetrics,
          userId,
          command
        );

        return res.status(403).json({
          success: false,
          message: 'Voice command blocked due to security concerns',
          securityWarning: 'High risk score detected',
        });
      }

      // Process the command (this would integrate with your command processing logic)
      const processingResult = await this.executeVoiceCommand(
        command,
        intent,
        confidence,
        userId,
        deviceInfo,
        securityMetrics
      );

      const processingTime = Date.now() - startTime;

      // Log the command
      logVoiceCommand(
        userId,
        deviceInfo,
        securityMetrics,
        command,
        intent,
        processingResult.success,
        confidence,
        processingTime,
        voiceData,
        processingResult.error
      );

      // Log analytics
      logVoiceAnalytics(
        command,
        intent,
        processingResult.success,
        deviceInfo,
        userId
      );

      // Update device information
      await this.updateDeviceVoiceUsage(deviceInfo, securityMetrics, userId);

      res.status(processingResult.success ? 200 : 400).json({
        success: processingResult.success,
        message: processingResult.message,
        action: processingResult.action,
        feedback: processingResult.feedback,
        processingTime,
        deviceSummary: {
          deviceType: deviceInfo.deviceType,
          platform: deviceInfo.platform,
          browser: deviceInfo.browser?.name,
          riskScore: securityMetrics.riskScore,
        },
      });
    } catch (error) {
      const processingTime = Date.now() - startTime;

      logger.error('Voice command processing error:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        processingTime,
        deviceInfo: formatDeviceInfoForLogging(extractDeviceInfo(req)),
      });

      res.status(500).json({
        success: false,
        message: 'Internal server error during voice command processing',
      });
    }
  };

  /**
   * Get voice capabilities for the current device
   */
  static getCapabilities = async (req: Request, res: Response) => {
    try {
      const deviceInfo = extractDeviceInfo(req);
      const securityMetrics = analyzeSecurityRisk(deviceInfo);
      const userId = req.user?.id;

      // Determine device capabilities based on user agent and device info
      const capabilities = this.analyzeDeviceCapabilities(deviceInfo);

      // Log capability detection
      logVoiceCapabilityDetection(deviceInfo, capabilities, userId);

      // Determine recommended configuration
      const recommendedConfig = this.getRecommendedVoiceConfig(
        capabilities,
        securityMetrics,
        deviceInfo
      );

      res.status(200).json({
        success: true,
        capabilities,
        recommendedConfig,
        securityLevel: this.getSecurityLevel(securityMetrics.riskScore),
        deviceSummary: {
          deviceType: deviceInfo.deviceType,
          platform: deviceInfo.platform,
          browser: deviceInfo.browser?.name,
        },
      });
    } catch (error) {
      logger.error('Voice capabilities check error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to check voice capabilities',
      });
    }
  };

  /**
   * Start voice session
   */
  static startSession = async (req: Request, res: Response) => {
    try {
      const deviceInfo = extractDeviceInfo(req);
      const securityMetrics = analyzeSecurityRisk(deviceInfo);
      const userId = req.user?.id;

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
      logVoiceSessionEvent('session_start', deviceInfo, userId, { sessionId });

      res.status(200).json({
        success: true,
        sessionId,
        message: 'Voice session started',
        expiresIn: 30 * 60 * 1000, // 30 minutes
      });
    } catch (error) {
      logger.error('Voice session start error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to start voice session',
      });
    }
  };

  /**
   * End voice session
   */
  static endSession = async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.body;
      const deviceInfo = extractDeviceInfo(req);
      const userId = req.user?.id;

      // Log session end
      logVoiceSessionEvent('session_end', deviceInfo, userId, { sessionId });

      res.status(200).json({
        success: true,
        message: 'Voice session ended',
      });
    } catch (error) {
      logger.error('Voice session end error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to end voice session',
      });
    }
  };

  /**
   * Get voice usage analytics
   */
  static getAnalytics = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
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
    } catch (error) {
      logger.error('Voice analytics error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get voice analytics',
      });
    }
  };

  /**
   * Update voice settings for user
   */
  static updateSettings = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const { voiceSettings } = req.body;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const user = await User.findById(userId);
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
      user.securityProfile = {
        ...user.securityProfile,
        voiceEnabled: voiceSettings.enabled,
        voiceConfidenceThreshold: voiceSettings.confidenceThreshold,
        voiceFeedbackEnabled: voiceSettings.feedbackEnabled,
        voiceLanguage: voiceSettings.language,
      } as any;

      await user.save();

      res.status(200).json({
        success: true,
        message: 'Voice settings updated successfully',
        settings: voiceSettings,
      });
    } catch (error) {
      logger.error('Voice settings update error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update voice settings',
      });
    }
  };

  /**
   * Execute voice command (private method)
   */
  private static async executeVoiceCommand(
    command: string,
    intent: any,
    confidence: number,
    userId?: string,
    deviceInfo?: any,
    securityMetrics?: any
  ): Promise<{
    success: boolean;
    message: string;
    action?: any;
    feedback?: any;
    error?: any;
  }> {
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
      switch (intent?.action) {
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
            message: `Search for "${intent.parameters?.query}" processed`,
            action: intent,
            feedback: {
              type: 'success',
              message: `Searching for ${intent.parameters?.query}`,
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
    } catch (error) {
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
  }

  /**
   * Analyze device capabilities for voice
   */
  private static analyzeDeviceCapabilities(deviceInfo: any): any {
    const userAgent = deviceInfo.userAgent.toLowerCase();
    const browser = deviceInfo.browser?.name?.toLowerCase() || '';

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
  private static checkWebSpeechAPISupport(
    userAgent: string,
    browser: string
  ): boolean {
    // Chrome, Edge, Safari support Web Speech API
    return ['chrome', 'edge', 'safari'].some((b) => browser.includes(b));
  }

  /**
   * Estimate audio quality based on device
   */
  private static estimateAudioQuality(
    deviceInfo: any
  ): 'low' | 'medium' | 'high' {
    if (deviceInfo.deviceType === 'mobile') return 'medium';
    if (deviceInfo.deviceType === 'desktop') return 'high';
    return 'medium';
  }

  /**
   * Get browser support level
   */
  private static getBrowserSupportLevel(
    browser: string
  ): 'full' | 'partial' | 'none' {
    if (['chrome', 'edge'].some((b) => browser.includes(b))) return 'full';
    if (['safari', 'firefox'].some((b) => browser.includes(b)))
      return 'partial';
    return 'none';
  }

  /**
   * Get recommended voice configuration
   */
  private static getRecommendedVoiceConfig(
    capabilities: any,
    securityMetrics: any,
    deviceInfo: any
  ): any {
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
  private static getSecurityLevel(
    riskScore: number
  ): 'low' | 'medium' | 'high' {
    if (riskScore < 30) return 'low';
    if (riskScore < 70) return 'medium';
    return 'high';
  }

  /**
   * Update device voice usage statistics
   */
  private static async updateDeviceVoiceUsage(
    deviceInfo: any,
    securityMetrics: any,
    userId?: string
  ): Promise<void> {
    try {
      const device = await DeviceInfoModel.findOne({
        deviceFingerprint: deviceInfo.deviceFingerprint,
      });

      if (device) {
        device.lastSeen = new Date();
        device.totalRequests += 1;

        // Add voice-specific tracking using the existing fields
        // We'll use the existing successfulAuths and failedAuths fields
        // and add a comment in the device schema for voice usage tracking

        await device.save();
      }
    } catch (error) {
      logger.error('Failed to update device voice usage:', error);
    }
  }
}

export default VoiceController;

// Export individual methods for route binding
export const {
  processCommand,
  getCapabilities,
  startSession,
  endSession,
  getAnalytics,
  updateSettings,
} = VoiceController;
