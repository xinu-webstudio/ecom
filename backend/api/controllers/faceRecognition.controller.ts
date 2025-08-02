import { Request, Response } from 'express';
import { FacialRecognitionService } from '../services/facialRecognition.service';
import { mlFaceService } from '../services/FacialRecognition-faceapi.service';
import { optimizedFaceService } from '../services/FacialRecognition-optimized.service';
import { ultraFastFaceService } from '../services/FacialRecognition-ultrafast.service';
import { balancedFaceService } from '../services/FacialRecognition-balanced.service';
import { logger } from '../../utils/logger';
import { User } from '../models/user.model';
import { generateToken } from '../utilities/generateToken';
import multer from 'multer';
import {
  extractDeviceInfo,
  analyzeSecurityRisk,
  formatDeviceInfoForLogging,
  getDeviceSummary,
} from '../utilities/deviceInfo.utility';

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Initialize services
const originalFaceService = new FacialRecognitionService();

export class FaceRecognitionController {
  /**
   * Enroll user face using original service
   */
  static enrollFaceOriginal = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const { userId } = req.body;
        const imageFile = req.file;

        if (!userId) {
          return res.status(400).json({
            success: false,
            message: 'User ID is required',
          });
        }

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const result = await originalFaceService.enrollUserFace(
          userId,
          imageFile.buffer
        );

        logger.info(`Face enrollment attempt for user ${userId}:`, result);

        if (result.success) {
          res.status(200).json({
            success: true,
            message: 'Face enrolled successfully',
            quality: result.quality,
          });
        } else {
          res.status(400).json({
            success: false,
            message: 'Face enrollment failed',
            quality: result.quality,
          });
        }
      } catch (error) {
        logger.error('Face enrollment error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during face enrollment',
        });
      }
    },
  ];

  /**
   * Enroll user face using ML face-api.js service
   */
  static enrollFaceML = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const { userId } = req.body;
        const imageFile = req.file;

        // If no userId provided, try to get from token
        let targetUserId = userId;
        if (!targetUserId) {
          const token = req.headers.authorization?.replace('Bearer ', '');
          if (token) {
            try {
              // You might need to decode the token to get user ID
              // For now, we'll require userId to be provided
              return res.status(400).json({
                success: false,
                message: 'User ID is required for face enrollment',
              });
            } catch (error) {
              return res.status(401).json({
                success: false,
                message: 'Invalid authentication token',
              });
            }
          } else {
            return res.status(400).json({
              success: false,
              message: 'User ID is required',
            });
          }
        }

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const result = await mlFaceService.registerUserFace(
          targetUserId,
          imageFile.buffer
        );

        logger.info(
          `ML Face enrollment attempt for user ${targetUserId}:`,
          result
        );

        // Return response in format expected by frontend
        if (result.success) {
          res.status(200).json({
            success: true,
            message: result.message,
            data: {
              faceId: targetUserId, // Use userId as faceId
              quality: 1.0, // Face-api.js doesn't return quality, so we'll use 1.0
            },
          });
        } else {
          res.status(400).json({
            success: false,
            message: result.message,
          });
        }
      } catch (error) {
        logger.error('ML Face enrollment error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during ML face enrollment',
        });
      }
    },
  ];

  /**
   * Authenticate user using original service
   */
  static authenticateOriginal = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const imageFile = req.file;
        const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
        const userAgent = req.get('User-Agent') || 'unknown';

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const result = await originalFaceService.authenticateUser(
          imageFile.buffer,
          ipAddress,
          userAgent
        );

        logger.info('Face authentication attempt:', {
          success: result.success,
          userId: result.userId,
          confidence: result.confidence,
          ipAddress,
        });

        res.status(result.success ? 200 : 401).json(result);
      } catch (error) {
        logger.error('Face authentication error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during face authentication',
        });
      }
    },
  ];

  /**
   * Authenticate user using ML face-api.js service
   */
  static authenticateML = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const imageFile = req.file;

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const result = await mlFaceService.authenticateUser(imageFile.buffer);

        logger.info('ML Face authentication attempt:', {
          success: result.success,
          userId: result.userId,
          confidence: result.confidence,
        });

        if (result.success && result.userId) {
          // Fetch user data from database
          const user = await User.findById(result.userId).select('-password');

          if (!user) {
            return res.status(401).json({
              success: false,
              message: 'User not found',
            });
          }

          // Check if user has admin privileges
          if (user.role !== 'admin' && user.role !== 'superadmin') {
            return res.status(403).json({
              success: false,
              message: 'Access denied - insufficient privileges',
            });
          }

          // Generate authentication token
          const token = generateToken(res, user);

          // Return response in format expected by frontend
          res.status(200).json({
            success: true,
            message: 'Face authenticated successfully',
            data: {
              token,
              user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
              },
              userId: result.userId,
              confidence: result.confidence,
            },
          });
        } else {
          res.status(401).json({
            success: false,
            message: result.message || 'Authentication failed',
          });
        }
      } catch (error) {
        logger.error('ML Face authentication error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during ML face authentication',
        });
      }
    },
  ];

  /**
   * Enroll user face using optimized service
   */
  static enrollFaceOptimized = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const { userId } = req.body;
        const imageFile = req.file;

        let targetUserId = userId;
        if (!targetUserId) {
          return res.status(400).json({
            success: false,
            message: 'User ID is required',
          });
        }

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const startTime = Date.now();
        const result = await optimizedFaceService.registerUserFace(
          targetUserId,
          imageFile.buffer
        );
        const totalTime = Date.now() - startTime;

        logger.info(
          `Optimized Face enrollment attempt for user ${targetUserId}:`,
          { ...result, processingTime: totalTime }
        );

        if (result.success) {
          res.status(200).json({
            success: true,
            message: result.message,
            data: {
              faceId: targetUserId,
              quality: 1.0,
              processingTime: totalTime,
            },
          });
        } else {
          res.status(400).json({
            success: false,
            message: result.message,
          });
        }
      } catch (error) {
        logger.error('Optimized Face enrollment error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during optimized face enrollment',
        });
      }
    },
  ];

  /**
   * Authenticate user using optimized service
   */
  static authenticateOptimized = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const imageFile = req.file;

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const startTime = Date.now();
        const result = await optimizedFaceService.authenticateUser(
          imageFile.buffer
        );
        const totalTime = Date.now() - startTime;

        logger.info('Optimized Face authentication attempt:', {
          success: result.success,
          userId: result.userId,
          confidence: result.confidence,
          processingTime: totalTime,
        });

        if (result.success && result.userId) {
          const user = await User.findById(result.userId).select('-password');

          if (!user) {
            return res.status(401).json({
              success: false,
              message: 'User not found',
            });
          }

          if (user.role !== 'admin' && user.role !== 'superadmin') {
            return res.status(403).json({
              success: false,
              message: 'Access denied - insufficient privileges',
            });
          }

          const token = generateToken(res, user);

          res.status(200).json({
            success: true,
            message: 'Face authenticated successfully',
            data: {
              token,
              user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
              },
              userId: result.userId,
              confidence: result.confidence,
              processingTime: totalTime,
            },
          });
        } else {
          res.status(401).json({
            success: false,
            message: result.message || 'Authentication failed',
          });
        }
      } catch (error) {
        logger.error('Optimized Face authentication error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during optimized face authentication',
        });
      }
    },
  ];

  /**
   * Enroll user face using ultra-fast service
   */
  static enrollFaceUltraFast = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const { userId } = req.body;
        const imageFile = req.file;

        let targetUserId = userId;
        if (!targetUserId) {
          return res.status(400).json({
            success: false,
            message: 'User ID is required',
          });
        }

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const startTime = Date.now();
        const result = await ultraFastFaceService.registerUserFace(
          targetUserId,
          imageFile.buffer
        );
        const totalTime = Date.now() - startTime;

        logger.info(
          `Ultra-fast Face enrollment attempt for user ${targetUserId}:`,
          { ...result, processingTime: totalTime }
        );

        if (result.success) {
          res.status(200).json({
            success: true,
            message: result.message,
            data: {
              faceId: targetUserId,
              quality: 1.0,
              processingTime: totalTime,
            },
          });
        } else {
          res.status(400).json({
            success: false,
            message: result.message,
          });
        }
      } catch (error) {
        logger.error('Ultra-fast Face enrollment error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during ultra-fast face enrollment',
        });
      }
    },
  ];

  /**
   * Authenticate user using ultra-fast service
   */
  static authenticateUltraFast = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const imageFile = req.file;

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const startTime = Date.now();
        const result = await ultraFastFaceService.authenticateUser(
          imageFile.buffer
        );
        const totalTime = Date.now() - startTime;

        logger.info('Ultra-fast Face authentication attempt:', {
          success: result.success,
          userId: result.userId,
          confidence: result.confidence,
          processingTime: totalTime,
        });

        if (result.success && result.userId) {
          const user = await User.findById(result.userId).select('-password');

          if (!user) {
            return res.status(401).json({
              success: false,
              message: 'User not found',
            });
          }

          if (user.role !== 'admin' && user.role !== 'superadmin') {
            return res.status(403).json({
              success: false,
              message: 'Access denied - insufficient privileges',
            });
          }

          const token = generateToken(res, user);

          res.status(200).json({
            success: true,
            message: 'Face authenticated ultra-fast',
            data: {
              token,
              user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
              },
              userId: result.userId,
              confidence: result.confidence,
              processingTime: totalTime,
            },
          });
        } else {
          res.status(401).json({
            success: false,
            message: result.message || 'Authentication failed',
          });
        }
      } catch (error) {
        logger.error('Ultra-fast Face authentication error:', error);
        res.status(500).json({
          success: false,
          message:
            'Internal server error during ultra-fast face authentication',
        });
      }
    },
  ];

  /**
   * Enroll user face using balanced service (RECOMMENDED)
   */
  static enrollFaceBalanced = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const { userId } = req.body;
        const imageFile = req.file;

        let targetUserId = userId;
        if (!targetUserId) {
          return res.status(400).json({
            success: false,
            message: 'User ID is required',
          });
        }

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        const startTime = Date.now();
        const result = await balancedFaceService.registerUserFace(
          targetUserId,
          imageFile.buffer
        );
        const totalTime = Date.now() - startTime;

        logger.info(
          `Balanced Face enrollment attempt for user ${targetUserId}:`,
          { ...result, processingTime: totalTime }
        );

        if (result.success) {
          res.status(200).json({
            success: true,
            message: result.message,
            data: {
              faceId: targetUserId,
              quality: 1.0,
              processingTime: totalTime,
            },
          });
        } else {
          res.status(400).json({
            success: false,
            message: result.message,
          });
        }
      } catch (error) {
        logger.error('Balanced Face enrollment error:', error);
        res.status(500).json({
          success: false,
          message: 'Internal server error during balanced face enrollment',
        });
      }
    },
  ];

  /**
   * Authenticate user using balanced service (RECOMMENDED)
   */
  static authenticateBalanced = [
    upload.single('image'),
    async (req: Request, res: Response) => {
      try {
        const imageFile = req.file;

        if (!imageFile) {
          return res.status(400).json({
            success: false,
            message: 'Image file is required',
          });
        }

        // Extract comprehensive device information
        const deviceInfo = extractDeviceInfo(req);
        const securityMetrics = analyzeSecurityRisk(deviceInfo);

        const startTime = Date.now();
        const result = await balancedFaceService.authenticateUser(
          imageFile.buffer,
          deviceInfo,
          securityMetrics
        );
        const totalTime = Date.now() - startTime;

        logger.info('Balanced Face authentication attempt:', {
          success: result.success,
          userId: result.userId,
          confidence: result.confidence,
          processingTime: totalTime,
          deviceInfo: formatDeviceInfoForLogging(deviceInfo),
          securityMetrics: {
            riskScore: securityMetrics.riskScore,
            deviceTrustScore: securityMetrics.deviceTrustScore,
            riskFactors: securityMetrics.riskFactors,
          },
        });

        if (result.success && result.userId) {
          const user = await User.findById(result.userId).select('-password');

          if (!user) {
            return res.status(401).json({
              success: false,
              message: 'User not found',
            });
          }

          if (user.role !== 'admin' && user.role !== 'superadmin') {
            return res.status(403).json({
              success: false,
              message: 'Access denied - insufficient privileges',
            });
          }

          const token = generateToken(res, user);

          res.status(200).json({
            success: true,
            message: 'Face authenticated securely',
            data: {
              token,
              user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
              },
              userId: result.userId,
              confidence: result.confidence,
              processingTime: totalTime,
              deviceSummary: getDeviceSummary(deviceInfo),
              securityInfo: {
                riskScore: securityMetrics.riskScore,
                deviceTrustScore: securityMetrics.deviceTrustScore,
                isSecureConnection: securityMetrics.riskScore < 30,
              },
            },
          });
        } else {
          res.status(401).json({
            success: false,
            message: result.message || 'Authentication failed',
            deviceSummary: getDeviceSummary(deviceInfo),
            securityInfo: {
              riskScore: securityMetrics.riskScore,
              deviceTrustScore: securityMetrics.deviceTrustScore,
              riskFactors: securityMetrics.riskFactors,
            },
          });
        }
      } catch (error) {
        // Extract device info for error logging even if main process failed
        const deviceInfo = extractDeviceInfo(req);
        const securityMetrics = analyzeSecurityRisk(deviceInfo);

        logger.error('Balanced Face authentication error:', {
          error: error instanceof Error ? error.message : 'Unknown error',
          deviceInfo: formatDeviceInfoForLogging(deviceInfo),
          securityMetrics: {
            riskScore: securityMetrics.riskScore,
            deviceTrustScore: securityMetrics.deviceTrustScore,
            riskFactors: securityMetrics.riskFactors,
          },
        });

        res.status(500).json({
          success: false,
          message: 'Internal server error during balanced face authentication',
          deviceSummary: getDeviceSummary(deviceInfo),
          securityInfo: {
            riskScore: securityMetrics.riskScore,
            deviceTrustScore: securityMetrics.deviceTrustScore,
          },
        });
      }
    },
  ];

  /**
   * Get service statistics
   */
  static getStats = async (_req: Request, res: Response) => {
    try {
      const mlStats = mlFaceService.getStats();
      const optimizedStats = optimizedFaceService.getStats();
      const ultraFastStats = ultraFastFaceService.getStats();
      const balancedStats = await balancedFaceService.getStats(); // Now async

      res.status(200).json({
        success: true,
        data: {
          mlService: mlStats,
          optimizedService: optimizedStats,
          ultraFastService: ultraFastStats,
          balancedService: balancedStats,
          originalService: {
            isInitialized: true,
          },
        },
      });
    } catch (error) {
      logger.error('Error getting face recognition stats:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error getting stats',
      });
    }
  };

  /**
   * Delete user face data from ML service
   */
  static deleteUserFace = async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      const deleted = await mlFaceService.deleteUserFace(userId);

      res.status(200).json({
        success: true,
        message: deleted
          ? 'User face data deleted successfully'
          : 'No face data found for user',
        deleted,
      });
    } catch (error) {
      logger.error('Error deleting user face data:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error deleting face data',
      });
    }
  };

  /**
   * Update ML service threshold
   */
  static updateThreshold = async (req: Request, res: Response) => {
    try {
      const { threshold } = req.body;

      if (typeof threshold !== 'number' || threshold <= 0 || threshold > 1) {
        return res.status(400).json({
          success: false,
          message: 'Threshold must be a number between 0 and 1',
        });
      }

      mlFaceService.updateThreshold(threshold);

      res.status(200).json({
        success: true,
        message: 'Threshold updated successfully',
        threshold,
      });
    } catch (error) {
      logger.error('Error updating threshold:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error updating threshold',
      });
    }
  };
}
