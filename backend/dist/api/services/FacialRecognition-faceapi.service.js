"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mlFaceService = exports.MLFaceRecognitionService = void 0;
const faceapi = __importStar(require("face-api.js"));
const canvas_1 = require("canvas");
const sharp_1 = __importDefault(require("sharp"));
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
// Try to use TensorFlow.js Node.js backend for better performance (optional)
try {
    require('@tensorflow/tfjs-node');
    console.log('Using TensorFlow.js Node.js backend for better performance');
}
catch (error) {
    console.log('TensorFlow.js Node.js backend not available, using default backend');
}
// Patch face-api.js to work with Node.js
faceapi.env.monkeyPatch({
    Canvas: canvas_1.Canvas,
    Image: canvas_1.Image,
    ImageData: canvas_1.ImageData,
});
class MLFaceRecognitionService {
    constructor() {
        this.isInitialized = false;
        this.faceDescriptors = new Map();
        this.modelsPath = './models';
        this.descriptorsPath = './data/face_descriptors.json';
        this.minConfidence = 0.5;
        this.maxDistance = 0.6; // Lower = more strict matching
        this.loadStoredDescriptors();
    }
    /**
     * Initialize face-api.js models
     */
    initialize() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.isInitialized)
                return;
            try {
                console.log('Loading face-api.js models...');
                // Load required models
                yield Promise.all([
                    faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
                    faceapi.nets.ageGenderNet.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceExpressionNet.loadFromDisk(this.modelsPath),
                ]);
                this.isInitialized = true;
                console.log('Face-api.js models loaded successfully');
            }
            catch (error) {
                console.log('Failed to load face-api.js models:', error);
                throw new Error('Face recognition initialization failed');
            }
        });
    }
    /**
     * Load stored face descriptors from file
     */
    loadStoredDescriptors() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const data = yield promises_1.default.readFile(this.descriptorsPath, 'utf-8');
                const stored = JSON.parse(data);
                for (const [userId, descriptors] of Object.entries(stored)) {
                    this.faceDescriptors.set(userId, descriptors.map((d) => ({
                        userId,
                        descriptor: new Float32Array(d.descriptor),
                        timestamp: new Date(d.timestamp),
                    })));
                }
                console.log(`Loaded ${this.faceDescriptors.size} user face descriptors`);
            }
            catch (error) {
                console.log('No existing face descriptors found, starting fresh');
            }
        });
    }
    /**
     * Save face descriptors to file
     */
    saveDescriptors() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const toSave = {};
                for (const [userId, descriptors] of this.faceDescriptors.entries()) {
                    toSave[userId] = descriptors.map((d) => ({
                        userId: d.userId,
                        descriptor: Array.from(d.descriptor),
                        timestamp: d.timestamp,
                    }));
                }
                // Ensure directory exists
                yield promises_1.default.mkdir(path_1.default.dirname(this.descriptorsPath), { recursive: true });
                yield promises_1.default.writeFile(this.descriptorsPath, JSON.stringify(toSave, null, 2));
                console.log('Face descriptors saved successfully');
            }
            catch (error) {
                console.log('Failed to save face descriptors:', error);
            }
        });
    }
    /**
     * Process image buffer and return Canvas image
     */
    processImageBuffer(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Use Sharp to process and normalize the image
                const processedBuffer = yield (0, sharp_1.default)(imageBuffer)
                    .resize(640, 480, { fit: 'cover' })
                    .jpeg({ quality: 90 })
                    .toBuffer();
                // Create Canvas Image
                const img = new canvas_1.Image();
                img.src = processedBuffer;
                return img;
            }
            catch (error) {
                console.log('Image processing error:', error);
                throw new Error('Failed to process image');
            }
        });
    }
    /**
     * Detect and analyze face in image
     */
    detectFace(image) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // PERFORMANCE OPTIMIZATION: Single detection call with all features
                const detection = yield faceapi
                    .detectSingleFace(image, new faceapi.SsdMobilenetv1Options({
                    minConfidence: this.minConfidence,
                }))
                    .withFaceLandmarks()
                    .withFaceDescriptor()
                    .withAgeAndGender()
                    .withFaceExpressions();
                if (!detection) {
                    return null;
                }
                const response = {
                    detection,
                    ageGender: detection.age !== undefined
                        ? {
                            age: detection.age,
                            gender: detection.gender,
                            genderProbability: detection.genderProbability,
                        }
                        : undefined,
                    expressions: detection.expressions,
                };
                console.log(response, 'response from detect face function');
                return response;
            }
            catch (error) {
                console.log('Face detection error:', error);
                return null;
            }
        });
    }
    /**
     * Validate face quality for registration/authentication
     */
    validateFaceQuality(detection, expressions) {
        // Check detection confidence
        if (detection.detection.score < this.minConfidence) {
            return { valid: false, message: 'Face detection confidence too low' };
        }
        // Check face size (should be reasonable portion of image)
        const faceBox = detection.detection.box;
        if (faceBox.width < 100 || faceBox.height < 100) {
            return { valid: false, message: 'Face too small in image' };
        }
        // Check if face is roughly centered and upright
        const landmarks = detection.landmarks;
        const leftEye = landmarks.getLeftEye();
        const rightEye = landmarks.getRightEye();
        if (leftEye.length === 0 || rightEye.length === 0) {
            return { valid: false, message: 'Could not detect eye landmarks' };
        }
        // Calculate eye level (should be roughly horizontal)
        const leftEyeCenter = leftEye.reduce((acc, point) => ({
            x: acc.x + point.x / leftEye.length,
            y: acc.y + point.y / leftEye.length,
        }), { x: 0, y: 0 });
        const rightEyeCenter = rightEye.reduce((acc, point) => ({
            x: acc.x + point.x / rightEye.length,
            y: acc.y + point.y / rightEye.length,
        }), { x: 0, y: 0 });
        const eyeAngle = (Math.abs(Math.atan2(rightEyeCenter.y - leftEyeCenter.y, rightEyeCenter.x - leftEyeCenter.x)) *
            180) /
            Math.PI;
        if (eyeAngle > 15) {
            return { valid: false, message: 'Face is tilted too much' };
        }
        // Liveness check using expressions (if available)
        if (expressions) {
            const totalExpression = Object.values(expressions).reduce((sum, val) => sum + val, 0);
            if (totalExpression < 0.1) {
                return { valid: false, message: 'Image appears to be static/printed' };
            }
        }
        return { valid: true };
    }
    /**
     * Register a user's face
     */
    registerUserFace(userId, imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Face recognition service not initialized');
            }
            try {
                const image = yield this.processImageBuffer(imageBuffer);
                const result = yield this.detectFace(image);
                if (!result) {
                    return { success: false, message: 'No face detected in image' };
                }
                const { detection, expressions } = result;
                // Validate face quality
                const validation = this.validateFaceQuality(detection, expressions);
                if (!validation.valid) {
                    return { success: false, message: validation.message };
                }
                // Store face descriptor
                const faceDescriptor = {
                    userId,
                    descriptor: detection.descriptor,
                    timestamp: new Date(),
                };
                console.log(faceDescriptor, 'face description');
                if (!this.faceDescriptors.has(userId)) {
                    this.faceDescriptors.set(userId, []);
                }
                this.faceDescriptors.get(userId).push(faceDescriptor);
                // Keep only the last 3 descriptors per user
                const userDescriptors = this.faceDescriptors.get(userId);
                if (userDescriptors.length > 3) {
                    userDescriptors.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
                    this.faceDescriptors.set(userId, userDescriptors.slice(0, 3));
                }
                yield this.saveDescriptors();
                console.log(`Face registered for user ${userId}`);
                return { success: true, message: 'Face registered successfully' };
            }
            catch (error) {
                console.log('Face registration error:', error);
                return { success: false, message: 'Face registration failed' };
            }
        });
    }
    /**
     * Authenticate user by face
     */
    authenticateUser(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Face recognition service not initialized');
            }
            try {
                const image = yield this.processImageBuffer(imageBuffer);
                const result = yield this.detectFace(image);
                if (!result) {
                    return { success: false, message: 'No face detected in image' };
                }
                const { detection, expressions } = result;
                // Validate face quality
                const validation = this.validateFaceQuality(detection, expressions);
                if (!validation.valid) {
                    return { success: false, message: validation.message };
                }
                const inputDescriptor = detection.descriptor;
                let bestMatch = null;
                // Compare with all stored descriptors
                for (const [userId, descriptors] of this.faceDescriptors.entries()) {
                    for (const stored of descriptors) {
                        const distance = faceapi.euclideanDistance(inputDescriptor, stored.descriptor);
                        if (distance < this.maxDistance) {
                            if (!bestMatch || distance < bestMatch.distance) {
                                bestMatch = { userId, distance };
                            }
                        }
                    }
                }
                if (!bestMatch) {
                    return { success: false, message: 'No matching face found' };
                }
                // Convert distance to confidence percentage (lower distance = higher confidence)
                const confidence = Math.max(0, (1 - bestMatch.distance / this.maxDistance) * 100);
                console.log(`Face authenticated for user ${bestMatch.userId} with distance: ${bestMatch.distance.toFixed(3)}, confidence: ${confidence.toFixed(1)}%`);
                return {
                    success: true,
                    userId: bestMatch.userId,
                    confidence: Math.round(confidence),
                    message: 'Face authenticated successfully',
                };
            }
            catch (error) {
                console.log('Face authentication error:', error);
                return { success: false, message: 'Authentication failed' };
            }
        });
    }
    /**
     * Delete user's face data
     */
    deleteUserFace(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const deleted = this.faceDescriptors.delete(userId);
                if (deleted) {
                    yield this.saveDescriptors();
                    console.log(`Deleted face data for user ${userId}`);
                }
                return deleted;
            }
            catch (error) {
                console.log('Face deletion error:', error);
                return false;
            }
        });
    }
    /**
     * Get service statistics
     */
    getStats() {
        const totalDescriptors = Array.from(this.faceDescriptors.values()).reduce((sum, descriptors) => sum + descriptors.length, 0);
        return {
            totalUsers: this.faceDescriptors.size,
            totalDescriptors,
            isInitialized: this.isInitialized,
        };
    }
    /**
     * Update similarity threshold
     */
    updateThreshold(maxDistance) {
        if (maxDistance > 0 && maxDistance <= 1) {
            this.maxDistance = maxDistance;
            console.log(`Updated face matching threshold to ${maxDistance}`);
        }
    }
}
exports.MLFaceRecognitionService = MLFaceRecognitionService;
// Usage example
exports.mlFaceService = new MLFaceRecognitionService();
// Initialize on startup
exports.mlFaceService.initialize().catch((error) => {
    console.log('Failed to initialize ML face recognition:', error);
});
