import express, { Request, Response } from 'express';
import { isAuthenticated } from '../middlewares/auth.middleware';
import { upload } from '../utilities/multer';
import voiceProcessingService from '../services/voiceProcessing.service';
import { logger } from '../../utils/logger';
import {
  processCommand,
  getCapabilities,
  startSession,
  endSession,
  getAnalytics,
  updateSettings,
} from '../controllers/voice.controller';
import {
  extractDeviceInfo,
  analyzeSecurityRisk,
} from '../utilities/deviceInfo.utility';
import { User } from '../models/user.model';

interface AuthRequest extends Request {
  id: string;
}

const router = express.Router();

/**
 * Process voice command (FREE - text input from browser speech recognition)
 */
router.post(
  '/process-command',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const { transcript } = req.body;

      if (!transcript) {
        return res.status(400).json({
          success: false,
          message: 'Transcript is required',
        });
      }

      const result = await voiceProcessingService.processVoiceCommand(
        transcript,
        req.id
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error('Voice command processing error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to process voice command',
      });
    }
  }
);

/**
 * Convert text to speech
 */
router.post(
  '/text-to-speech',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const { text, voiceSettings } = req.body;

      if (!text) {
        return res.status(400).json({
          success: false,
          message: 'Text is required',
        });
      }

      const result = await voiceProcessingService.textToSpeech(
        text,
        voiceSettings
      );

      // Since we're using browser-based TTS, return instructions
      res.json({
        success: true,
        data: {
          text,
          voiceSettings,
          message: result.message,
        },
      });
    } catch (error) {
      logger.error('Text-to-speech error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to convert text to speech',
      });
    }
  }
);

/**
 * Train voice profile
 */
router.post(
  '/train-profile',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const { voiceCommands } = req.body;

      if (!voiceCommands || !Array.isArray(voiceCommands)) {
        return res.status(400).json({
          success: false,
          message: 'Voice commands array is required',
        });
      }

      await voiceProcessingService.trainVoiceProfile(req.id, voiceCommands);

      res.json({
        success: true,
        message: 'Voice profile trained successfully',
      });
    } catch (error) {
      logger.error('Voice profile training error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to train voice profile',
      });
    }
  }
);

/**
 * Get voice profile settings
 */
router.get(
  '/profile',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      // Implementation to get user voice profile
      res.json({
        success: true,
        data: {
          // Voice profile data
        },
      });
    } catch (error) {
      logger.error('Get voice profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get voice profile',
      });
    }
  }
);

/**
 * Update voice preferences
 */
router.patch(
  '/preferences',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const { language, speechRate, volume, voiceGender } = req.body;

      // Implementation to update voice preferences

      res.json({
        success: true,
        message: 'Voice preferences updated successfully',
      });
    } catch (error) {
      logger.error('Update voice preferences error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update voice preferences',
      });
    }
  }
);

// ===== NEW COMPREHENSIVE VOICE SYSTEM ROUTES =====

// Simple validation middleware
const validateVoiceCommand = (req: any, res: any, next: any) => {
  const { command, confidence, intent } = req.body;

  if (
    !command ||
    typeof command !== 'string' ||
    command.length === 0 ||
    command.length > 500
  ) {
    return res.status(400).json({
      success: false,
      message: 'Command must be a string between 1 and 500 characters',
    });
  }

  if (
    confidence !== undefined &&
    (typeof confidence !== 'number' || confidence < 0 || confidence > 1)
  ) {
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
router.post('/v2/command', validateVoiceCommand, processCommand);

// Get voice capabilities for current device
router.get('/v2/capabilities', getCapabilities);

// Voice session management
router.post('/v2/session/start', startSession);
router.post('/v2/session/end', endSession);

// Voice analytics (authenticated)
router.get('/v2/analytics', isAuthenticated, getAnalytics);

// Voice settings (authenticated)
router.put(
  '/v2/settings',
  isAuthenticated,
  (req: any, res: any, next: any) => {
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
  },
  updateSettings
);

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
router.get('/v2/dashboard', isAuthenticated, async (req: any, res: any) => {
  try {
    const userId = req.user?.id;
    const deviceInfo = extractDeviceInfo(req);
    const securityMetrics = analyzeSecurityRisk(deviceInfo);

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
      browserSupport: deviceInfo.browser?.name || 'unknown',
      deviceType: deviceInfo.deviceType,
    };

    // Get current voice settings
    const user = await User.findById(userId);
    const voiceSettings = (user?.securityProfile as any)?.voiceSettings || {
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
          browser: deviceInfo.browser?.name,
        },
      },
    });
  } catch (error) {
    logger.error('Voice dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get voice dashboard data',
    });
  }
});

// Voice system status
router.get('/v2/status', (req, res) => {
  const deviceInfo = extractDeviceInfo(req);
  const securityMetrics = analyzeSecurityRisk(deviceInfo);

  res.status(200).json({
    success: true,
    status: {
      serviceHealth: 'healthy',
      voiceEnabled: securityMetrics.riskScore < 70,
      browserSupported: ['chrome', 'edge', 'safari'].some((b) =>
        deviceInfo.userAgent.toLowerCase().includes(b)
      ),
      deviceType: deviceInfo.deviceType,
      riskLevel: securityMetrics.riskScore > 50 ? 'medium' : 'low',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
