import { Router } from 'express';
import { FaceRecognitionController } from '../controllers/faceRecognition.controller';

const router = Router();

// Original service routes
router.post('/enroll/original', FaceRecognitionController.enrollFaceOriginal);
router.post(
  '/authenticate/original',
  FaceRecognitionController.authenticateOriginal
);

// ML face-api.js service routes
router.post('/enroll/ml', FaceRecognitionController.enrollFaceML);
router.post('/authenticate/ml', FaceRecognitionController.authenticateML);

// Optimized service routes (recommended for production)
router.post('/enroll/optimized', FaceRecognitionController.enrollFaceOptimized);
router.post(
  '/authenticate/optimized',
  FaceRecognitionController.authenticateOptimized
);

// Ultra-fast service routes (maximum speed, minimal quality checks)
router.post('/enroll/ultrafast', FaceRecognitionController.enrollFaceUltraFast);
router.post(
  '/authenticate/ultrafast',
  FaceRecognitionController.authenticateUltraFast
);

// Balanced service routes (RECOMMENDED - fast + secure)
router.post('/enroll/balanced', FaceRecognitionController.enrollFaceBalanced);
router.post(
  '/authenticate/balanced',
  FaceRecognitionController.authenticateBalanced
);

// Management routes
router.get('/stats', FaceRecognitionController.getStats);
router.delete('/user/:userId', FaceRecognitionController.deleteUserFace);
router.put('/threshold', FaceRecognitionController.updateThreshold);

export default router;
