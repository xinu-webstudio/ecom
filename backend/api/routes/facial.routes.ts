import express, { Request, Response } from 'express';
import { isAuthenticated } from '../middlewares/auth.middleware';
import { upload } from '../utilities/multer';
import facialRecognitionService from '../services/facialRecognition.service';
import { generateToken } from '../utilities/generateToken';
import { logger } from '../../utils/logger';
import { User } from '../models/user.model';
import FacialProfile from '../../database/schemas/facialProfile.schema';

interface AuthRequest extends Request {
  id: string;
}

const router = express.Router();

router.get('/hello', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Hello from facial recognition API',
  });
});

/**
 * Debug endpoint to check facial profiles
 */
router.get('/debug/profiles', async (req: Request, res: Response) => {
  try {
    const profiles = await FacialProfile.find({})
      .select('+faceDescriptors')
      .lean();

    const debugInfo = profiles.map((profile) => ({
      userId: profile.userId,
      isActive: profile.isActive,
      descriptorsCount: profile.faceDescriptors?.length || 0,
      descriptorTypes: profile.faceDescriptors?.map((d) => typeof d) || [],
      descriptorSamples:
        profile.faceDescriptors?.map((d) =>
          typeof d === 'string' ? d.substring(0, 16) + '...' : d
        ) || [],
      enrollmentPhotos: profile.enrollmentPhotos?.length || 0,
      lastLogin: profile.lastLogin,
    }));

    res.json({
      success: true,
      data: {
        totalProfiles: profiles.length,
        profiles: debugInfo,
      },
    });
  } catch (error) {
    logger.error('Debug profiles error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get debug info',
    });
  }
});

/**
 * Test facial authentication with any image (for debugging)
 */
router.post(
  '/debug/test-auth',
  upload.single('faceImage'),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Face image is required for testing',
        });
      }

      console.log('🧪 DEBUG: Testing facial authentication...');

      const result = await facialRecognitionService.authenticateUser(
        req.file.buffer,
        req.ip || 'test-ip',
        req.get('User-Agent') || 'test-agent'
      );

      res.json({
        success: true,
        testResult: result,
        imageSize: req.file.buffer.length,
        message: 'Test completed - check console for detailed logs',
      });
    } catch (error) {
      logger.error('Test auth error:', error);
      res.status(500).json({
        success: false,
        message: 'Test failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * SECURITY: Clear ALL legacy data and force secure re-enrollment
 */
router.delete(
  '/security/clear-all-legacy',
  async (req: Request, res: Response) => {
    try {
      // Remove ALL legacy string descriptors from ALL profiles for security
      const result = await FacialProfile.updateMany(
        {},
        {
          $pull: {
            faceDescriptors: { $type: 'string' }, // Remove ALL string hashes
          },
        }
      );

      // Only remove profiles with no descriptors (keep profiles with at least 1)
      const cleanupResult = await FacialProfile.deleteMany({
        faceDescriptors: { $size: 0 }, // Only remove profiles with no descriptors
      });

      res.json({
        success: true,
        message: 'All legacy data cleared for security',
        profilesUpdated: result.modifiedCount,
        profilesRemoved: cleanupResult.deletedCount,
      });
    } catch (error) {
      logger.error('Clear all legacy error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to clear legacy data',
      });
    }
  }
);

/**
 * Clear legacy data for specific user (for testing)
 */
router.delete(
  '/debug/clear-legacy/:userId',
  async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      // Remove only legacy string descriptors, keep new feature arrays
      const result = await FacialProfile.findOneAndUpdate(
        { userId },
        {
          $pull: {
            faceDescriptors: { $type: 'string' }, // Remove only string hashes
          },
        },
        { new: true }
      );

      res.json({
        success: true,
        message: 'Legacy data cleared',
        remainingDescriptors: result?.faceDescriptors?.length || 0,
      });
    } catch (error) {
      logger.error('Clear legacy error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to clear legacy data',
      });
    }
  }
);

/**
 * Get user's facial profile
 */
router.get(
  '/profile',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const facialProfile = await FacialProfile.findOne({
        userId: req.id,
      }).select('+faceDescriptors');

      if (!facialProfile) {
        return res.status(404).json({
          success: false,
          message: 'Facial profile not found',
        });
      }

      // Get recent login history (last 10 attempts)
      const loginHistory =
        facialProfile.loginHistory?.slice(-10).reverse() || [];

      res.json({
        success: true,
        data: {
          isActive: facialProfile.isActive,
          enrollmentPhotos: facialProfile.enrollmentPhotos || [],
          securitySettings: {
            requireLiveness:
              facialProfile.securitySettings?.requireLiveness || false,
            confidenceThreshold:
              facialProfile.securitySettings?.confidenceThreshold || 0.8,
            maxAttempts: facialProfile.securitySettings?.maxAttempts || 3,
          },
          loginHistory: loginHistory.map((entry: any) => ({
            timestamp: entry.timestamp,
            confidence: entry.confidence,
            success: entry.success,
            ipAddress: entry.ipAddress,
          })),
          lastLogin: loginHistory.find((entry: any) => entry.success)
            ?.timestamp,
          enrollmentCount: facialProfile.faceDescriptors?.length || 0,
        },
      });
    } catch (error) {
      logger.error('Get facial profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get facial profile',
      });
    }
  }
);

/**
 * Enroll user face for recognition
 */
router.post(
  '/enroll',
  isAuthenticated,
  upload.single('faceImage'),
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Face image is required',
        });
      }

      const result = await facialRecognitionService.enrollUserFace(
        req.id,
        req.file.buffer
      );

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message:
            'Face enrollment failed. Please ensure good lighting and face visibility.',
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
    } catch (error) {
      logger.error('Face enrollment error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to enroll face',
      });
    }
  }
);

/**
 * Authenticate user using facial recognition
 */
router.post(
  '/authenticate',
  upload.single('faceImage'),
  async (req: Request, res: Response) => {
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

      const result = await facialRecognitionService.authenticateUser(
        req.file.buffer,
        ipAddress,
        userAgent
      );

      if (!result.success) {
        return res.status(401).json({
          success: false,
          message: result.message || 'Authentication failed',
        });
      }

      // Fetch user details for token generation
      const user = await User.findById(result.userId);
      if (!user) {
        return res.status(500).json({
          success: false,
          message: 'User not found',
        });
      }

      // Generate JWT token for authenticated user
      const token = generateToken(res, user);

      // Remove sensitive data from user object
      const userWithoutPassword = await User.findById(result.userId).select(
        '-password'
      );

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
    } catch (error) {
      logger.error('Facial authentication error:', error);
      res.status(500).json({
        success: false,
        message: 'Authentication failed',
      });
    }
  }
);

/**
 * Delete user's facial profile
 */
router.delete(
  '/profile',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const facialProfile = await FacialProfile.findOneAndDelete({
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
    } catch (error) {
      logger.error('Delete facial profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete facial profile',
      });
    }
  }
);

/**
 * Get facial recognition settings
 */
router.get(
  '/settings',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      // Implementation to get facial recognition settings
      res.json({
        success: true,
        data: {
          // Facial recognition settings
        },
      });
    } catch (error) {
      logger.error('Get facial settings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get facial recognition settings',
      });
    }
  }
);

/**
 * Update facial recognition security settings
 */
router.patch(
  '/security-settings',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const { requireLiveness, confidenceThreshold, maxAttempts, isActive } =
        req.body;

      const updateData: any = {};

      if (typeof requireLiveness === 'boolean') {
        updateData['securitySettings.requireLiveness'] = requireLiveness;
      }

      if (
        typeof confidenceThreshold === 'number' &&
        confidenceThreshold >= 0.1 &&
        confidenceThreshold <= 1.0
      ) {
        updateData['securitySettings.confidenceThreshold'] =
          confidenceThreshold;
      }

      if (
        typeof maxAttempts === 'number' &&
        maxAttempts >= 1 &&
        maxAttempts <= 10
      ) {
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

      const facialProfile = await FacialProfile.findOneAndUpdate(
        { userId: req.id },
        { $set: updateData },
        { new: true, upsert: false }
      );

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
    } catch (error) {
      logger.error('Update facial security settings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update security settings',
      });
    }
  }
);

/**
 * Get authentication history
 */
router.get(
  '/login-history',
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const facialProfile = await FacialProfile.findOne({ userId: req.id });

      if (!facialProfile) {
        return res.json({
          success: true,
          data: [],
        });
      }

      const loginHistory =
        facialProfile.loginHistory?.map((entry: any) => ({
          timestamp: entry.timestamp,
          confidence: entry.confidence,
          success: entry.success,
          ipAddress: entry.ipAddress,
          userAgent: entry.userAgent,
        })) || [];

      res.json({
        success: true,
        data: loginHistory.reverse(), // Most recent first
      });
    } catch (error) {
      logger.error('Get login history error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get login history',
      });
    }
  }
);

export default router;
