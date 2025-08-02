import * as faceapi from 'face-api.js';
import { Canvas, Image, ImageData } from 'canvas';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

// Try to use TensorFlow.js Node.js backend for better performance
try {
  require('@tensorflow/tfjs-node');
  console.log('Using TensorFlow.js Node.js backend for balanced performance');
} catch (error) {
  console.log(
    'TensorFlow.js Node.js backend not available, using default backend'
  );
}

// Patch face-api.js to work with Node.js
faceapi.env.monkeyPatch({
  Canvas: Canvas as any,
  Image: Image as any,
  ImageData: ImageData as any,
});

interface FaceDescriptor {
  userId: string;
  descriptor: Float32Array;
  timestamp: Date;
}

interface AuthResult {
  success: boolean;
  userId?: string;
  confidence?: number;
  message?: string;
}

// OPTIMIZED service: Fast performance with proper security
class OptimizedFaceRecognitionService {
  private static instance: OptimizedFaceRecognitionService;
  private isInitialized = false;
  private faceDescriptors: Map<string, FaceDescriptor[]> = new Map();
  private readonly modelsPath = './models';
  private readonly descriptorsPath = './data/face_descriptors_optimized.json';

  // Image processing cache to avoid reprocessing
  private imageCache = new Map<string, Image>();
  private readonly maxCacheSize = 50;

  // BALANCED SECURITY SETTINGS - slightly relaxed for speed
  private readonly minConfidence = 0.55; // Slightly lower for faster processing
  private readonly maxDistance = 0.48; // Slightly more lenient
  private readonly minFaceSize = 60; // Smaller minimum for faster processing

  static getInstance(): OptimizedFaceRecognitionService {
    if (!OptimizedFaceRecognitionService.instance) {
      OptimizedFaceRecognitionService.instance =
        new OptimizedFaceRecognitionService();
    }
    return OptimizedFaceRecognitionService.instance;
  }

  private constructor() {
    this.loadStoredDescriptorsSync(); // Load synchronously on startup
  }

  /**
   * Initialize models with optimizations
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('Loading optimized face models...');
      const startTime = Date.now();

      // Load models in parallel with timeout
      await Promise.race([
        Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
          faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
          faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
        ]),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Model loading timeout')), 10000)
        ),
      ]);

      this.isInitialized = true;
      const loadTime = Date.now() - startTime;
      console.log(`Optimized models loaded in ${loadTime}ms`);
    } catch (error) {
      console.log('Failed to load optimized models:', error);
      throw new Error('Optimized face recognition initialization failed');
    }
  }

  /**
   * Load stored face descriptors synchronously for faster startup
   */
  private loadStoredDescriptorsSync(): void {
    try {
      // Use synchronous read for faster startup
      const data = require('fs').readFileSync(this.descriptorsPath, 'utf-8');
      const stored = JSON.parse(data);

      for (const [userId, descriptors] of Object.entries(stored)) {
        this.faceDescriptors.set(
          userId,
          (descriptors as any[]).map((d) => ({
            userId,
            descriptor: new Float32Array(d.descriptor),
            timestamp: new Date(d.timestamp),
          }))
        );
      }

      console.log(
        `Loaded ${this.faceDescriptors.size} optimized face descriptors`
      );
    } catch (error) {
      console.log('No existing optimized descriptors found, starting fresh');
    }
  }

  /**
   * Heavily optimized image processing for speed
   */
  private async processImageBufferFast(imageBuffer: Buffer): Promise<Image> {
    try {
      // Create cache key from buffer hash
      const cacheKey = require('crypto')
        .createHash('md5')
        .update(imageBuffer)
        .digest('hex');

      // Check cache first
      if (this.imageCache.has(cacheKey)) {
        console.log('Using cached processed image');
        return this.imageCache.get(cacheKey)!;
      }

      const startTime = Date.now();

      // SPEED OPTIMIZED: Lower quality but much faster
      const processedBuffer = await sharp(imageBuffer)
        .resize(224, 224, {
          // Smaller size for speed
          fit: 'cover',
          kernel: sharp.kernel.nearest, // Fastest kernel
        })
        .jpeg({
          quality: 60, // Lower quality for speed
          progressive: false,
          mozjpeg: false,
        })
        .toBuffer();

      const img = new Image();
      img.src = processedBuffer;

      // Cache the processed image
      this.manageCacheSize();
      this.imageCache.set(cacheKey, img);

      const processTime = Date.now() - startTime;
      console.log(`Optimized image processed in ${processTime}ms`);

      return img;
    } catch (error) {
      console.log('Optimized image processing error:', error);
      throw new Error('Failed to process image');
    }
  }

  /**
   * Manage cache size to prevent memory issues
   */
  private manageCacheSize(): void {
    if (this.imageCache.size >= this.maxCacheSize) {
      const firstKey = this.imageCache.keys().next().value;
      this.imageCache.delete(firstKey as any);
    }
  }

  /**
   * Fast face detection with timeout
   */
  private async detectFaceFast(image: Image): Promise<any> {
    try {
      const startTime = Date.now();

      // Add timeout to prevent hanging
      const detectionPromise = faceapi
        .detectSingleFace(
          image as any,
          new faceapi.SsdMobilenetv1Options({
            minConfidence: this.minConfidence, // 0.55 for speed
            maxResults: 1,
          })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      // Race detection with timeout
      const detection = await Promise.race([
        detectionPromise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Detection timeout')), 3000)
        ),
      ]);

      const detectTime = Date.now() - startTime;
      console.log(`Optimized detection completed in ${detectTime}ms`);

      return detection;
    } catch (error) {
      console.log('Optimized detection error:', error);
      return null;
    }
  }

  /**
   * Streamlined face quality validation for speed
   */
  private validateFaceQualityFast(detection: any): {
    valid: boolean;
    message?: string;
  } {
    if (!detection) {
      return { valid: false, message: 'No face detected in image' };
    }

    // Quick confidence check
    if (detection.detection.score < this.minConfidence) {
      return {
        valid: false,
        message: `Face detection confidence too low: ${(
          detection.detection.score * 100
        ).toFixed(1)}%`,
      };
    }

    // Quick size check
    const faceBox = detection.detection.box;
    if (faceBox.width < this.minFaceSize || faceBox.height < this.minFaceSize) {
      return {
        valid: false,
        message: `Face too small: ${Math.round(faceBox.width)}x${Math.round(
          faceBox.height
        )}`,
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
  async registerUserFace(
    userId: string,
    imageBuffer: Buffer
  ): Promise<{ success: boolean; message: string }> {
    if (!this.isInitialized) {
      throw new Error('Optimized face recognition service not initialized');
    }

    try {
      const totalStartTime = Date.now();

      const image = await this.processImageBufferFast(imageBuffer);
      const detection = await this.detectFaceFast(image);

      const validation = this.validateFaceQualityFast(detection);
      if (!validation.valid) {
        return { success: false, message: validation.message! };
      }

      // Store face descriptor
      const faceDescriptor: FaceDescriptor = {
        userId,
        descriptor: detection.descriptor,
        timestamp: new Date(),
      };

      if (!this.faceDescriptors.has(userId)) {
        this.faceDescriptors.set(userId, []);
      }

      this.faceDescriptors.get(userId)!.push(faceDescriptor);

      // Keep only the last 2 descriptors per user for speed
      const userDescriptors = this.faceDescriptors.get(userId)!;
      if (userDescriptors.length > 2) {
        userDescriptors.sort(
          (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
        );
        this.faceDescriptors.set(userId, userDescriptors.slice(0, 2));
      }

      // Save asynchronously without blocking
      process.nextTick(() => this.saveDescriptorsAsync().catch(console.error));

      const totalTime = Date.now() - totalStartTime;
      console.log(
        `Optimized registration completed in ${totalTime}ms for user ${userId}`
      );

      return { success: true, message: 'Face registered successfully' };
    } catch (error) {
      console.log('Optimized registration error:', error);
      return { success: false, message: 'Face registration failed' };
    }
  }

  /**
   * Optimized face authentication with fast matching
   */
  async authenticateUser(imageBuffer: Buffer): Promise<AuthResult> {
    if (!this.isInitialized) {
      throw new Error('Optimized face recognition service not initialized');
    }

    try {
      const totalStartTime = Date.now();

      const image = await this.processImageBufferFast(imageBuffer);
      const detection = await this.detectFaceFast(image);

      const validation = this.validateFaceQualityFast(detection);
      if (!validation.valid) {
        return { success: false, message: validation.message! };
      }

      const inputDescriptor = detection.descriptor;
      let bestMatch: { userId: string; distance: number } | null = null;

      console.log(
        `Comparing against ${this.faceDescriptors.size} registered users`
      );

      // Optimized comparison - early exit on good match
      for (const [userId, descriptors] of this.faceDescriptors.entries()) {
        for (const stored of descriptors) {
          const distance = faceapi.euclideanDistance(
            inputDescriptor,
            stored.descriptor
          );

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
        if (bestMatch && bestMatch.distance < 0.25) break;
      }

      if (!bestMatch) {
        console.log(
          `No match found. Best distance was above threshold of ${this.maxDistance}`
        );
        return { success: false, message: 'No matching face found' };
      }

      // Relaxed security check for speed
      if (bestMatch.distance > 0.4) {
        console.log(
          `Match found but distance too high: ${bestMatch.distance.toFixed(
            3
          )} > 0.4`
        );
        return { success: false, message: 'Face match not confident enough' };
      }

      const confidence = Math.max(
        0,
        (1 - bestMatch.distance / this.maxDistance) * 100
      );
      const totalTime = Date.now() - totalStartTime;

      console.log(
        `Optimized authentication completed in ${totalTime}ms for user ${
          bestMatch.userId
        } with distance: ${bestMatch.distance.toFixed(
          3
        )}, confidence: ${confidence.toFixed(1)}%`
      );

      return {
        success: true,
        userId: bestMatch.userId,
        confidence: Math.round(confidence),
        message: 'Face authenticated successfully',
      };
    } catch (error) {
      console.log('Optimized authentication error:', error);
      return { success: false, message: 'Authentication failed' };
    }
  }

  /**
   * Non-blocking save descriptors
   */
  private async saveDescriptorsAsync(): Promise<void> {
    try {
      const toSave: any = {};

      for (const [userId, descriptors] of this.faceDescriptors.entries()) {
        toSave[userId] = descriptors.map((d) => ({
          userId: d.userId,
          descriptor: Array.from(d.descriptor),
          timestamp: d.timestamp,
        }));
      }

      await fs.mkdir(path.dirname(this.descriptorsPath), { recursive: true });
      await fs.writeFile(this.descriptorsPath, JSON.stringify(toSave, null, 2));

      console.log('Optimized descriptors saved asynchronously');
    } catch (error) {
      console.log('Failed to save optimized descriptors:', error);
    }
  }

  /**
   * Pre-warm the service for faster first use
   */
  async preWarm(): Promise<void> {
    try {
      console.log('Pre-warming optimized face recognition service...');

      // Create a small test image to warm up the pipeline
      const testImageBuffer = await sharp({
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
      await this.processImageBufferFast(testImageBuffer);

      console.log('Pre-warming completed');
    } catch (error) {
      console.log('Pre-warming failed:', error);
    }
  }

  /**
   * Delete user's face data
   */
  async deleteUserFace(userId: string): Promise<boolean> {
    try {
      const deleted = this.faceDescriptors.delete(userId);
      if (deleted) {
        process.nextTick(() =>
          this.saveDescriptorsAsync().catch(console.error)
        );
        console.log(`Deleted optimized face data for user ${userId}`);
      }
      return deleted;
    } catch (error) {
      console.log('Optimized deletion error:', error);
      return false;
    }
  }

  /**
   * Get service statistics
   */
  getStats(): {
    totalUsers: number;
    totalDescriptors: number;
    isInitialized: boolean;
  } {
    const totalDescriptors = Array.from(this.faceDescriptors.values()).reduce(
      (sum, descriptors) => sum + descriptors.length,
      0
    );

    return {
      totalUsers: this.faceDescriptors.size,
      totalDescriptors,
      isInitialized: this.isInitialized,
    };
  }

  /**
   * Clear image cache to free memory
   */
  clearCache(): void {
    this.imageCache.clear();
    console.log('Image cache cleared');
  }

  /**
   * Update security thresholds
   */
  updateSecuritySettings(minConfidence?: number, maxDistance?: number): void {
    if (minConfidence && minConfidence >= 0.4 && minConfidence <= 0.9) {
      (this as any).minConfidence = minConfidence;
      console.log(`Updated minimum confidence to ${minConfidence}`);
    }

    if (maxDistance && maxDistance >= 0.3 && maxDistance <= 0.6) {
      (this as any).maxDistance = maxDistance;
      console.log(`Updated maximum distance to ${maxDistance}`);
    }
  }
}

// Export optimized singleton instance
export const optimizedFaceService =
  OptimizedFaceRecognitionService.getInstance();

// Initialize and pre-warm on startup
(async () => {
  try {
    await optimizedFaceService.initialize();
    await optimizedFaceService.preWarm();
    console.log('Optimized face recognition service ready');
  } catch (error) {
    console.log('Failed to initialize optimized face recognition:', error);
  }
})();
