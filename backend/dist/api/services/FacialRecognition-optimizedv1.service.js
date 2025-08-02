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
// Try to use TensorFlow.js Node.js backend for better performance
try {
    require('@tensorflow/tfjs-node');
    console.log('Using TensorFlow.js Node.js backend for balanced performance');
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
// OPTIMIZED service: Fast performance with proper security
class OptimizedFaceRecognitionService {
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
        this.descriptorsPath = './data/face_descriptors_optimized.json';
        // Image processing cache to avoid reprocessing
        this.imageCache = new Map();
        this.maxCacheSize = 50;
        // BALANCED SECURITY SETTINGS - slightly relaxed for speed
        this.minConfidence = 0.55; // Slightly lower for faster processing
        this.maxDistance = 0.48; // Slightly more lenient
        this.minFaceSize = 60; // Smaller minimum for faster processing
        this.loadStoredDescriptorsSync(); // Load synchronously on startup
    }
    /**
     * Initialize models with optimizations
     */
    initialize() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.isInitialized)
                return;
            try {
                console.log('Loading optimized face models...');
                const startTime = Date.now();
                // Load models in parallel with timeout
                yield Promise.race([
                    Promise.all([
                        faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
                        faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
                        faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
                    ]),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Model loading timeout')), 10000)),
                ]);
                this.isInitialized = true;
                const loadTime = Date.now() - startTime;
                console.log(`Optimized models loaded in ${loadTime}ms`);
            }
            catch (error) {
                console.log('Failed to load optimized models:', error);
                throw new Error('Optimized face recognition initialization failed');
            }
        });
    }
    /**
     * Load stored face descriptors synchronously for faster startup
     */
    loadStoredDescriptorsSync() {
        try {
            // Use synchronous read for faster startup
            const data = require('fs').readFileSync(this.descriptorsPath, 'utf-8');
            const stored = JSON.parse(data);
            for (const [userId, descriptors] of Object.entries(stored)) {
                this.faceDescriptors.set(userId, descriptors.map((d) => ({
                    userId,
                    descriptor: new Float32Array(d.descriptor),
                    timestamp: new Date(d.timestamp),
                })));
            }
            console.log(`Loaded ${this.faceDescriptors.size} optimized face descriptors`);
        }
        catch (error) {
            console.log('No existing optimized descriptors found, starting fresh');
        }
    }
    /**
     * Heavily optimized image processing for speed
     */
    processImageBufferFast(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Create cache key from buffer hash
                const cacheKey = require('crypto')
                    .createHash('md5')
                    .update(imageBuffer)
                    .digest('hex');
                // Check cache first
                if (this.imageCache.has(cacheKey)) {
                    console.log('Using cached processed image');
                    return this.imageCache.get(cacheKey);
                }
                const startTime = Date.now();
                // SPEED OPTIMIZED: Lower quality but much faster
                const processedBuffer = yield (0, sharp_1.default)(imageBuffer)
                    .resize(224, 224, {
                    // Smaller size for speed
                    fit: 'cover',
                    kernel: sharp_1.default.kernel.nearest, // Fastest kernel
                })
                    .jpeg({
                    quality: 60, // Lower quality for speed
                    progressive: false,
                    mozjpeg: false,
                })
                    .toBuffer();
                const img = new canvas_1.Image();
                img.src = processedBuffer;
                // Cache the processed image
                this.manageCacheSize();
                this.imageCache.set(cacheKey, img);
                const processTime = Date.now() - startTime;
                console.log(`Optimized image processed in ${processTime}ms`);
                return img;
            }
            catch (error) {
                console.log('Optimized image processing error:', error);
                throw new Error('Failed to process image');
            }
        });
    }
    /**
     * Manage cache size to prevent memory issues
     */
    manageCacheSize() {
        if (this.imageCache.size >= this.maxCacheSize) {
            const firstKey = this.imageCache.keys().next().value;
            this.imageCache.delete(firstKey);
        }
    }
    /**
     * Fast face detection with timeout
     */
    detectFaceFast(image) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const startTime = Date.now();
                // Add timeout to prevent hanging
                const detectionPromise = faceapi
                    .detectSingleFace(image, new faceapi.SsdMobilenetv1Options({
                    minConfidence: this.minConfidence, // 0.55 for speed
                    maxResults: 1,
                }))
                    .withFaceLandmarks()
                    .withFaceDescriptor();
                // Race detection with timeout
                const detection = yield Promise.race([
                    detectionPromise,
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Detection timeout')), 3000)),
                ]);
                const detectTime = Date.now() - startTime;
                console.log(`Optimized detection completed in ${detectTime}ms`);
                return detection;
            }
            catch (error) {
                console.log('Optimized detection error:', error);
                return null;
            }
        });
    }
    /**
     * Streamlined face quality validation for speed
     */
    validateFaceQualityFast(detection) {
        if (!detection) {
            return { valid: false, message: 'No face detected in image' };
        }
        // Quick confidence check
        if (detection.detection.score < this.minConfidence) {
            return {
                valid: false,
                message: `Face detection confidence too low: ${(detection.detection.score * 100).toFixed(1)}%`,
            };
        }
        // Quick size check
        const faceBox = detection.detection.box;
        if (faceBox.width < this.minFaceSize || faceBox.height < this.minFaceSize) {
            return {
                valid: false,
                message: `Face too small: ${Math.round(faceBox.width)}x${Math.round(faceBox.height)}`,
            };
        }
        // Skip complex validation for speed - just check if landmarks exist
        if (!detection.landmarks || detection.landmarks.positions.length < 60) {
            return {
                valid: false,
                message: 'Could not detect proper facial landmarks',
            };
        }
        return { valid: true };
    }
    /**
     * Optimized face registration
     */
    registerUserFace(userId, imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Optimized face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBufferFast(imageBuffer);
                const detection = yield this.detectFaceFast(image);
                const validation = this.validateFaceQualityFast(detection);
                if (!validation.valid) {
                    return { success: false, message: validation.message };
                }
                // Store face descriptor
                const faceDescriptor = {
                    userId,
                    descriptor: detection.descriptor,
                    timestamp: new Date(),
                };
                if (!this.faceDescriptors.has(userId)) {
                    this.faceDescriptors.set(userId, []);
                }
                this.faceDescriptors.get(userId).push(faceDescriptor);
                // Keep only the last 2 descriptors per user for speed
                const userDescriptors = this.faceDescriptors.get(userId);
                if (userDescriptors.length > 2) {
                    userDescriptors.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
                    this.faceDescriptors.set(userId, userDescriptors.slice(0, 2));
                }
                // Save asynchronously without blocking
                process.nextTick(() => this.saveDescriptorsAsync().catch(console.error));
                const totalTime = Date.now() - totalStartTime;
                console.log(`Optimized registration completed in ${totalTime}ms for user ${userId}`);
                return { success: true, message: 'Face registered successfully' };
            }
            catch (error) {
                console.log('Optimized registration error:', error);
                return { success: false, message: 'Face registration failed' };
            }
        });
    }
    /**
     * Optimized face authentication with fast matching
     */
    authenticateUser(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Optimized face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBufferFast(imageBuffer);
                const detection = yield this.detectFaceFast(image);
                const validation = this.validateFaceQualityFast(detection);
                if (!validation.valid) {
                    return { success: false, message: validation.message };
                }
                const inputDescriptor = detection.descriptor;
                let bestMatch = null;
                console.log(`Comparing against ${this.faceDescriptors.size} registered users`);
                // Optimized comparison - early exit on good match
                for (const [userId, descriptors] of this.faceDescriptors.entries()) {
                    for (const stored of descriptors) {
                        const distance = faceapi.euclideanDistance(inputDescriptor, stored.descriptor);
                        console.log(`User ${userId}: distance = ${distance.toFixed(3)}`);
                        // Early exit for very good matches
                        if (distance < 0.25) {
                            bestMatch = { userId, distance };
                            console.log(`Excellent match found early, stopping search`);
                            break;
                        }
                        if (distance < this.maxDistance) {
                            if (!bestMatch || distance < bestMatch.distance) {
                                bestMatch = { userId, distance };
                            }
                        }
                    }
                    // Break outer loop if excellent match found
                    if (bestMatch && bestMatch.distance < 0.25)
                        break;
                }
                if (!bestMatch) {
                    console.log(`No match found. Best distance was above threshold of ${this.maxDistance}`);
                    return { success: false, message: 'No matching face found' };
                }
                // Relaxed security check for speed
                if (bestMatch.distance > 0.4) {
                    console.log(`Match found but distance too high: ${bestMatch.distance.toFixed(3)} > 0.4`);
                    return { success: false, message: 'Face match not confident enough' };
                }
                const confidence = Math.max(0, (1 - bestMatch.distance / this.maxDistance) * 100);
                const totalTime = Date.now() - totalStartTime;
                console.log(`Optimized authentication completed in ${totalTime}ms for user ${bestMatch.userId} with distance: ${bestMatch.distance.toFixed(3)}, confidence: ${confidence.toFixed(1)}%`);
                return {
                    success: true,
                    userId: bestMatch.userId,
                    confidence: Math.round(confidence),
                    message: 'Face authenticated successfully',
                };
            }
            catch (error) {
                console.log('Optimized authentication error:', error);
                return { success: false, message: 'Authentication failed' };
            }
        });
    }
    /**
     * Non-blocking save descriptors
     */
    saveDescriptorsAsync() {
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
                console.log('Optimized descriptors saved asynchronously');
            }
            catch (error) {
                console.log('Failed to save optimized descriptors:', error);
            }
        });
    }
    /**
     * Pre-warm the service for faster first use
     */
    preWarm() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log('Pre-warming optimized face recognition service...');
                // Create a small test image to warm up the pipeline
                const testImageBuffer = yield (0, sharp_1.default)({
                    create: {
                        width: 224,
                        height: 224,
                        channels: 3,
                        background: { r: 128, g: 128, b: 128 },
                    },
                })
                    .jpeg()
                    .toBuffer();
                // Process test image to warm up Sharp and face-api
                yield this.processImageBufferFast(testImageBuffer);
                console.log('Pre-warming completed');
            }
            catch (error) {
                console.log('Pre-warming failed:', error);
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
                    process.nextTick(() => this.saveDescriptorsAsync().catch(console.error));
                    console.log(`Deleted optimized face data for user ${userId}`);
                }
                return deleted;
            }
            catch (error) {
                console.log('Optimized deletion error:', error);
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
     * Clear image cache to free memory
     */
    clearCache() {
        this.imageCache.clear();
        console.log('Image cache cleared');
    }
    /**
     * Update security thresholds
     */
    updateSecuritySettings(minConfidence, maxDistance) {
        if (minConfidence && minConfidence >= 0.4 && minConfidence <= 0.9) {
            this.minConfidence = minConfidence;
            console.log(`Updated minimum confidence to ${minConfidence}`);
        }
        if (maxDistance && maxDistance >= 0.3 && maxDistance <= 0.6) {
            this.maxDistance = maxDistance;
            console.log(`Updated maximum distance to ${maxDistance}`);
        }
    }
}
// Export optimized singleton instance
exports.optimizedFaceService = OptimizedFaceRecognitionService.getInstance();
// Initialize and pre-warm on startup
(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield exports.optimizedFaceService.initialize();
        yield exports.optimizedFaceService.preWarm();
        console.log('Optimized face recognition service ready');
    }
    catch (error) {
        console.log('Failed to initialize optimized face recognition:', error);
    }
}))();
