import * as faceapi from 'face-api.js';
import { Canvas, Image, ImageData } from 'canvas';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

// Try to use TensorFlow.js Node.js backend for better performance (optional)
try {
  require('@tensorflow/tfjs-node');
  console.log('Using TensorFlow.js Node.js backend for better performance');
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

// PERFORMANCE OPTIMIZATION: Use functional approach with cached models
class OptimizedFaceRecognitionService {
  private static instance: OptimizedFaceRecognitionService;
  private isInitialized = false;
  private faceDescriptors: Map<string, FaceDescriptor[]> = new Map();
  private readonly modelsPath = './models';
  private readonly descriptorsPath = './data/face_descriptors.json';
  private readonly minConfidence = 0.5;
  private readonly maxDistance = 0.6;

  // Singleton pattern for better memory management
  static getInstance(): OptimizedFaceRecognitionService {
    if (!OptimizedFaceRecognitionService.instance) {
      OptimizedFaceRecognitionService.instance =
        new OptimizedFaceRecognitionService();
    }
    return OptimizedFaceRecognitionService.instance;
  }

  private constructor() {
    this.loadStoredDescriptors();
  }

  /**
   * Initialize face-api.js models (optimized)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('Loading face-api.js models...');
      const startTime = Date.now();

      // Load only essential models for faster startup
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
        faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
        faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
      ]);

      this.isInitialized = true;
      const loadTime = Date.now() - startTime;
      console.log(`Face-api.js models loaded successfully in ${loadTime}ms`);
    } catch (error) {
      console.log('Failed to load face-api.js models:', error);
      throw new Error('Face recognition initialization failed');
    }
  }

  /**
   * Load stored face descriptors from file
   */
  private async loadStoredDescriptors(): Promise<void> {
    try {
      const data = await fs.readFile(this.descriptorsPath, 'utf-8');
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

      console.log(`Loaded ${this.faceDescriptors.size} user face descriptors`);
    } catch (error) {
      console.log('No existing face descriptors found, starting fresh');
    }
  }

  /**
   * Process image buffer and return Canvas image (ULTRA OPTIMIZED)
   */
  private async processImageBuffer(imageBuffer: Buffer): Promise<Image> {
    try {
      const startTime = Date.now();

      // ULTRA OPTIMIZED: Even smaller size and faster processing
      const processedBuffer = await sharp(imageBuffer)
        .resize(224, 224, {
          fit: 'cover',
          kernel: sharp.kernel.nearest, // Fastest interpolation
        })
        .jpeg({
          quality: 75, // Lower quality for speed
          progressive: false, // Disable progressive for speed
          mozjpeg: false, // Disable mozjpeg for speed
        })
        .toBuffer();

      const img = new Image();
      img.src = processedBuffer;

      const processTime = Date.now() - startTime;
      console.log(`Image processed in ${processTime}ms`);

      return img;
    } catch (error) {
      console.log('Image processing error:', error);
      throw new Error('Failed to process image');
    }
  }

  /**
   * Detect face with minimal features for registration (ULTRA OPTIMIZED)
   */
  private async detectFaceForRegistration(image: Image): Promise<any> {
    try {
      const startTime = Date.now();

      // ULTRA OPTIMIZED: Lower confidence for faster detection
      const detection = await faceapi
        .detectSingleFace(
          image as any,
          new faceapi.SsdMobilenetv1Options({
            minConfidence: 0.3, // Lower confidence for speed
            maxResults: 1, // Only get the best result
          })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      const detectTime = Date.now() - startTime;
      console.log(`Face detection completed in ${detectTime}ms`);

      return detection;
    } catch (error) {
      console.log('Face detection error:', error);
      return null;
    }
  }

  /**
   * Basic face quality validation (simplified for speed)
   */
  private validateFaceQuality(detection: any): {
    valid: boolean;
    message?: string;
  } {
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
  async registerUserFace(
    userId: string,
    imageBuffer: Buffer
  ): Promise<{ success: boolean; message: string }> {
    if (!this.isInitialized) {
      throw new Error('Face recognition service not initialized');
    }

    try {
      const totalStartTime = Date.now();

      const image = await this.processImageBuffer(imageBuffer);
      const detection = await this.detectFaceForRegistration(image);

      const validation = this.validateFaceQuality(detection);
      if (!validation.valid) {
        return { success: false, message: validation.message! };
      }

      // Store face descriptor
      const faceDescriptor: FaceDescriptor = {
        userId,
        descriptor: detection.descriptor,
        timestamp: new Date(),
      };

      console.log(faceDescriptor, 'face description');

      if (!this.faceDescriptors.has(userId)) {
        this.faceDescriptors.set(userId, []);
      }

      this.faceDescriptors.get(userId)!.push(faceDescriptor);

      // Keep only the last 3 descriptors per user
      const userDescriptors = this.faceDescriptors.get(userId)!;
      if (userDescriptors.length > 3) {
        userDescriptors.sort(
          (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
        );
        this.faceDescriptors.set(userId, userDescriptors.slice(0, 3));
      }

      // Save asynchronously to avoid blocking
      this.saveDescriptors().catch(console.error);

      const totalTime = Date.now() - totalStartTime;
      console.log(
        `Face registration completed in ${totalTime}ms for user ${userId}`
      );

      return { success: true, message: 'Face registered successfully' };
    } catch (error) {
      console.log('Face registration error:', error);
      return { success: false, message: 'Face registration failed' };
    }
  }

  /**
   * Authenticate user by face (optimized)
   */
  async authenticateUser(imageBuffer: Buffer): Promise<AuthResult> {
    if (!this.isInitialized) {
      throw new Error('Face recognition service not initialized');
    }

    try {
      const totalStartTime = Date.now();

      const image = await this.processImageBuffer(imageBuffer);
      const detection = await this.detectFaceForRegistration(image);

      const validation = this.validateFaceQuality(detection);
      if (!validation.valid) {
        return { success: false, message: validation.message! };
      }

      const inputDescriptor = detection.descriptor;
      let bestMatch: { userId: string; distance: number } | null = null;

      // Optimized comparison using early exit
      for (const [userId, descriptors] of this.faceDescriptors.entries()) {
        for (const stored of descriptors) {
          const distance = faceapi.euclideanDistance(
            inputDescriptor,
            stored.descriptor
          );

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

      const confidence = Math.max(
        0,
        (1 - bestMatch.distance / this.maxDistance) * 100
      );
      const totalTime = Date.now() - totalStartTime;

      console.log(
        `Face authentication completed in ${totalTime}ms for user ${
          bestMatch.userId
        } with confidence: ${confidence.toFixed(1)}%`
      );

      return {
        success: true,
        userId: bestMatch.userId,
        confidence: Math.round(confidence),
        message: 'Face authenticated successfully',
      };
    } catch (error) {
      console.log('Face authentication error:', error);
      return { success: false, message: 'Authentication failed' };
    }
  }

  /**
   * Save face descriptors to file (async)
   */
  private async saveDescriptors(): Promise<void> {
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

      console.log('Face descriptors saved successfully');
    } catch (error) {
      console.log('Failed to save face descriptors:', error);
    }
  }

  /**
   * Delete user's face data
   */
  async deleteUserFace(userId: string): Promise<boolean> {
    try {
      const deleted = this.faceDescriptors.delete(userId);
      if (deleted) {
        this.saveDescriptors().catch(console.error);
        console.log(`Deleted face data for user ${userId}`);
      }
      return deleted;
    } catch (error) {
      console.log('Face deletion error:', error);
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
   * Update similarity threshold
   */
  updateThreshold(maxDistance: number): void {
    if (maxDistance > 0 && maxDistance <= 1) {
      (this as any).maxDistance = maxDistance;
      console.log(`Updated face matching threshold to ${maxDistance}`);
    }
  }
}

// Export optimized singleton instance
export const optimizedFaceService =
  OptimizedFaceRecognitionService.getInstance();

// Initialize on startup
optimizedFaceService.initialize().catch((error) => {
  console.log('Failed to initialize optimized face recognition:', error);
});
