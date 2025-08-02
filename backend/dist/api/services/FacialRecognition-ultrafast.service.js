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
exports.ultraFastFaceService = void 0;
const faceapi = __importStar(require("face-api.js"));
const canvas_1 = require("canvas");
const sharp_1 = __importDefault(require("sharp"));
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
// Try to use TensorFlow.js Node.js backend for better performance (optional)
try {
    require('@tensorflow/tfjs-node');
    console.log('Using TensorFlow.js Node.js backend for ultra-fast performance');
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
// ULTRA-FAST service with minimal quality checks for maximum speed
class UltraFastFaceRecognitionService {
    static getInstance() {
        if (!UltraFastFaceRecognitionService.instance) {
            UltraFastFaceRecognitionService.instance =
                new UltraFastFaceRecognitionService();
        }
        return UltraFastFaceRecognitionService.instance;
    }
    constructor() {
        this.isInitialized = false;
        this.faceDescriptors = new Map();
        this.modelsPath = './models';
        this.descriptorsPath = './data/face_descriptors_ultrafast.json';
        this.minConfidence = 0.2; // Very low for speed
        this.maxDistance = 0.7; // More lenient for speed
        this.loadStoredDescriptors();
    }
    /**
     * Initialize only essential models for maximum speed
     */
    initialize() {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.isInitialized)
                return;
            try {
                console.log('Loading ultra-fast face models...');
                const startTime = Date.now();
                // Load only the absolute minimum required models
                yield Promise.all([
                    faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
                    faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
                ]);
                this.isInitialized = true;
                const loadTime = Date.now() - startTime;
                console.log(`Ultra-fast models loaded in ${loadTime}ms`);
            }
            catch (error) {
                console.log('Failed to load ultra-fast models:', error);
                throw new Error('Ultra-fast face recognition initialization failed');
            }
        });
    }
    /**
     * Load stored face descriptors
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
                console.log(`Loaded ${this.faceDescriptors.size} ultra-fast face descriptors`);
            }
            catch (error) {
                console.log('No existing ultra-fast descriptors found, starting fresh');
            }
        });
    }
    /**
     * Ultra-fast image processing - minimal quality, maximum speed
     */
    processImageBuffer(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const startTime = Date.now();
                // ULTRA-FAST: Smallest possible size with fastest settings
                const processedBuffer = yield (0, sharp_1.default)(imageBuffer)
                    .resize(160, 160, {
                    fit: 'cover',
                    kernel: sharp_1.default.kernel.nearest, // Fastest
                    withoutEnlargement: true,
                })
                    .jpeg({
                    quality: 60, // Very low quality for maximum speed
                    progressive: false,
                    mozjpeg: false,
                    optimiseScans: false,
                    overshootDeringing: false,
                })
                    .toBuffer();
                const img = new canvas_1.Image();
                img.src = processedBuffer;
                const processTime = Date.now() - startTime;
                console.log(`Ultra-fast image processed in ${processTime}ms`);
                return img;
            }
            catch (error) {
                console.log('Ultra-fast image processing error:', error);
                throw new Error('Failed to process image ultra-fast');
            }
        });
    }
    /**
     * Ultra-fast face detection - minimal features
     */
    detectFaceUltraFast(image) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const startTime = Date.now();
                // ULTRA-FAST: Face detection with minimal landmarks for descriptor
                const detection = yield faceapi
                    .detectSingleFace(image, new faceapi.SsdMobilenetv1Options({
                    minConfidence: this.minConfidence,
                    maxResults: 1,
                }))
                    .withFaceLandmarks()
                    .withFaceDescriptor();
                const detectTime = Date.now() - startTime;
                console.log(`Ultra-fast detection completed in ${detectTime}ms`);
                return detection;
            }
            catch (error) {
                console.log('Ultra-fast detection error:', error);
                return null;
            }
        });
    }
    /**
     * Minimal quality validation for maximum speed
     */
    validateFaceQuality(detection) {
        if (!detection) {
            return { valid: false, message: 'No face detected' };
        }
        // Only basic confidence check - skip all other validations for speed
        if (detection.detection.score < this.minConfidence) {
            return { valid: false, message: 'Face detection confidence too low' };
        }
        return { valid: true };
    }
    /**
     * Ultra-fast face registration
     */
    registerUserFace(userId, imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Ultra-fast face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBuffer(imageBuffer);
                const detection = yield this.detectFaceUltraFast(image);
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
                if (!this.faceDescriptors.has(userId)) {
                    this.faceDescriptors.set(userId, []);
                }
                this.faceDescriptors.get(userId).push(faceDescriptor);
                // Keep only the last 2 descriptors per user (reduced for speed)
                const userDescriptors = this.faceDescriptors.get(userId);
                if (userDescriptors.length > 2) {
                    userDescriptors.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
                    this.faceDescriptors.set(userId, userDescriptors.slice(0, 2));
                }
                // Save asynchronously without waiting
                setImmediate(() => this.saveDescriptors().catch(console.error));
                const totalTime = Date.now() - totalStartTime;
                console.log(`Ultra-fast registration completed in ${totalTime}ms for user ${userId}`);
                return { success: true, message: 'Face registered ultra-fast' };
            }
            catch (error) {
                console.log('Ultra-fast registration error:', error);
                return { success: false, message: 'Ultra-fast registration failed' };
            }
        });
    }
    /**
     * Ultra-fast face authentication
     */
    authenticateUser(imageBuffer) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                throw new Error('Ultra-fast face recognition service not initialized');
            }
            try {
                const totalStartTime = Date.now();
                const image = yield this.processImageBuffer(imageBuffer);
                const detection = yield this.detectFaceUltraFast(image);
                console.log(detection, 'detection');
                const validation = this.validateFaceQuality(detection);
                console.log(validation, 'validation');
                if (!validation.valid) {
                    return { success: false, message: validation.message };
                }
                const inputDescriptor = detection.descriptor;
                let bestMatch = null;
                console.log(this.faceDescriptors.entries(), 'entries');
                // Ultra-fast comparison with early exit
                for (const [userId, descriptors] of this.faceDescriptors.entries()) {
                    for (const stored of descriptors) {
                        const distance = faceapi.euclideanDistance(inputDescriptor, stored.descriptor);
                        if (distance < this.maxDistance) {
                            if (!bestMatch || distance < bestMatch.distance) {
                                bestMatch = { userId, distance };
                                // Early exit if we find a very good match
                                if (distance < 0.4)
                                    break;
                            }
                        }
                    }
                    // Early exit if we found a good match
                    if (bestMatch && bestMatch.distance < 0.4)
                        break;
                }
                if (!bestMatch) {
                    return { success: false, message: 'No matching face found' };
                }
                const confidence = Math.max(0, (1 - bestMatch.distance / this.maxDistance) * 100);
                const totalTime = Date.now() - totalStartTime;
                console.log(`Ultra-fast authentication completed in ${totalTime}ms for user ${bestMatch.userId} with confidence: ${confidence.toFixed(1)}%`);
                return {
                    success: true,
                    userId: bestMatch.userId,
                    confidence: Math.round(confidence),
                    message: 'Face authenticated ultra-fast',
                };
            }
            catch (error) {
                console.log('Ultra-fast authentication error:', error);
                return { success: false, message: 'Ultra-fast authentication failed' };
            }
        });
    }
    /**
     * Save descriptors asynchronously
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
                console.log('Ultra-fast descriptors saved');
            }
            catch (error) {
                console.log('Failed to save ultra-fast descriptors:', error);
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
                    setImmediate(() => this.saveDescriptors().catch(console.error));
                    console.log(`Deleted ultra-fast face data for user ${userId}`);
                }
                return deleted;
            }
            catch (error) {
                console.log('Ultra-fast deletion error:', error);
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
}
// Export ultra-fast singleton instance
exports.ultraFastFaceService = UltraFastFaceRecognitionService.getInstance();
// Initialize on startup
exports.ultraFastFaceService.initialize().catch((error) => {
    console.log('Failed to initialize ultra-fast face recognition:', error);
});
