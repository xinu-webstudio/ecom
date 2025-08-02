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
exports.optimizedFaceService = void 0;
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
// PERFORMANCE OPTIMIZATION: Use functional approach with cached models
class OptimizedFaceRecognitionService {
    // Singleton pattern for better memory management
    static getInstance() {
        if (!OptimizedFaceRecognitionService.instance) {
            OptimizedFaceRecognitionService.instance =
                new OptimizedFaceRecognitionService();
        }
        return OptimizedFaceRecognitionService.instance;
    }
    constructor() {
        this.isInitialized = false;
        this.faceDescriptors = new Map();
        this.modelsPath = './models';
        this.descriptorsPath = './data/face_descriptors.json';
        this.minConfidence = 0.5;
        this.maxDistance = 0.6;
        this.loadStoredDescriptors();
    }
    /**
     * Initialize face-api.js models (optimized)
     */
    initialize() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.isInitialized)
                return;
            try {
                console.log('Loading face-api.js models...');
                const startTime = Date.now();
                // Load only essential models for faster startup
                yield Promise.all([
                    faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
                ]);
                this.isInitialized = true;
                const loadTime = Date.now() - startTime;
                console.log(`Face-api.js models loaded successfully in ${loadTime}ms`);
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
     * Process image buffer and return Canvas image (ULTRA OPTIMIZED)
     */
    processImageBuffer(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const startTime = Date.now();
                // ULTRA OPTIMIZED: Even smaller size and faster processing
                const processedBuffer = yield (0, sharp_1.default)(imageBuffer)
                    .resize(224, 224, {
                    fit: 'cover',
                    kernel: sharp_1.default.kernel.nearest, // Fastest interpolation
                })
                    .jpeg({
                    quality: 75, // Lower quality for speed
                    progressive: false, // Disable progressive for speed
                    mozjpeg: false, // Disable mozjpeg for speed
                })
                    .toBuffer();
                const img = new canvas_1.Image();
                img.src = processedBuffer;
                const processTime = Date.now() - startTime;
                console.log(`Image processed in ${processTime}ms`);
                return img;
            }
            catch (error) {
                console.log('Image processing error:', error);
                throw new Error('Failed to process image');
            }
        });
    }
    /**
     * Detect face with minimal features for registration (ULTRA OPTIMIZED)
     */
    detectFaceForRegistration(image) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const startTime = Date.now();
                // ULTRA OPTIMIZED: Lower confidence for faster detection
                const detection = yield faceapi
                    .detectSingleFace(image, new faceapi.SsdMobilenetv1Options({
                    minConfidence: 0.3, // Lower confidence for speed
                    maxResults: 1, // Only get the best result
                }))
                    .withFaceLandmarks()
                    .withFaceDescriptor();
                const detectTime = Date.now() - startTime;
                console.log(`Face detection completed in ${detectTime}ms`);
                return detection;
            }
            catch (error) {
                console.log('Face detection error:', error);
                return null;
            }
        });
    }
    /**
     * Basic face quality validation (simplified for speed)
     */
    validateFaceQuality(detection) {
        if (!detection) {
            return { valid: false, message: 'No face detected' };
        }
        // Basic confidence check
        if (detection.detection.score < this.minConfidence) {
            return { valid: false, message: 'Face detection confidence too low' };
        }
        // Basic size check
        const faceBox = detection.detection.box;
        if (faceBox.width < 50 || faceBox.height < 50) {
            return { valid: false, message: 'Face too small in image' };
        }
        return { valid: true };
    }
    /**
     * Register user face (optimized)
     */
    registerUserFace(userId, imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBuffer(imageBuffer);
                const detection = yield this.detectFaceForRegistration(image);
                const validation = this.validateFaceQuality(detection);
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
                // Save asynchronously to avoid blocking
                this.saveDescriptors().catch(console.error);
                const totalTime = Date.now() - totalStartTime;
                console.log(`Face registration completed in ${totalTime}ms for user ${userId}`);
                return { success: true, message: 'Face registered successfully' };
            }
            catch (error) {
                console.log('Face registration error:', error);
                return { success: false, message: 'Face registration failed' };
            }
        });
    }
    /**
     * Authenticate user by face (optimized)
     */
    authenticateUser(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBuffer(imageBuffer);
                const detection = yield this.detectFaceForRegistration(image);
                const validation = this.validateFaceQuality(detection);
                if (!validation.valid) {
                    return { success: false, message: validation.message };
                }
                const inputDescriptor = detection.descriptor;
                let bestMatch = null;
                // Optimized comparison using early exit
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
                const confidence = Math.max(0, (1 - bestMatch.distance / this.maxDistance) * 100);
                const totalTime = Date.now() - totalStartTime;
                console.log(`Face authentication completed in ${totalTime}ms for user ${bestMatch.userId} with confidence: ${confidence.toFixed(1)}%`);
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
     * Save face descriptors to file (async)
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
     * Delete user's face data
     */
    deleteUserFace(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const deleted = this.faceDescriptors.delete(userId);
                if (deleted) {
                    this.saveDescriptors().catch(console.error);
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
// Export optimized singleton instance
exports.optimizedFaceService = OptimizedFaceRecognitionService.getInstance();
// Initialize on startup
exports.optimizedFaceService.initialize().catch((error) => {
    console.log('Failed to initialize optimized face recognition:', error);
});
