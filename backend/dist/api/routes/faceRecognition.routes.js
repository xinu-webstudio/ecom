"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const faceRecognition_controller_1 = require("../controllers/faceRecognition.controller");
const router = (0, express_1.Router)();
// Original service routes
router.post('/enroll/original', faceRecognition_controller_1.FaceRecognitionController.enrollFaceOriginal);
router.post('/authenticate/original', faceRecognition_controller_1.FaceRecognitionController.authenticateOriginal);
// ML face-api.js service routes
router.post('/enroll/ml', faceRecognition_controller_1.FaceRecognitionController.enrollFaceML);
router.post('/authenticate/ml', faceRecognition_controller_1.FaceRecognitionController.authenticateML);
// Optimized service routes (recommended for production)
router.post('/enroll/optimized', faceRecognition_controller_1.FaceRecognitionController.enrollFaceOptimized);
router.post('/authenticate/optimized', faceRecognition_controller_1.FaceRecognitionController.authenticateOptimized);
// Ultra-fast service routes (maximum speed, minimal quality checks)
router.post('/enroll/ultrafast', faceRecognition_controller_1.FaceRecognitionController.enrollFaceUltraFast);
router.post('/authenticate/ultrafast', faceRecognition_controller_1.FaceRecognitionController.authenticateUltraFast);
// Balanced service routes (RECOMMENDED - fast + secure)
router.post('/enroll/balanced', faceRecognition_controller_1.FaceRecognitionController.enrollFaceBalanced);
router.post('/authenticate/balanced', faceRecognition_controller_1.FaceRecognitionController.authenticateBalanced);
// Management routes
router.get('/stats', faceRecognition_controller_1.FaceRecognitionController.getStats);
router.delete('/user/:userId', faceRecognition_controller_1.FaceRecognitionController.deleteUserFace);
router.put('/threshold', faceRecognition_controller_1.FaceRecognitionController.updateThreshold);
exports.default = router;
