import * as faceapi from 'face-api.js';
import { Canvas, Image, ImageData } from 'canvas';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

// Try to use TensorFlow.js Node.js backend for better performance (optional)
try {
  require('@tensorflow/tfjs-node');
  console.log('Using TensorFlow.js Node.js backend for ultra-fast performance');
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

// ULTRA-FAST service with minimal quality checks for maximum speed
class UltraFastFaceRecognitionService {
  private static instance: UltraFastFaceRecognitionService;
  private isInitialized = false;
  private faceDescriptors: Map<string, FaceDescriptor[]> = new Map();
  private readonly modelsPath = './models';
  private readonly descriptorsPath = './data/face_descriptors_ultrafast.json';
  private readonly minConfidence = 0.2; // Very low for speed
  private readonly maxDistance = 0.7; // More lenient for speed

  static getInstance(): UltraFastFaceRecognitionService {
    if (!UltraFastFaceRecognitionService.instance) {
      UltraFastFaceRecognitionService.instance =
        new UltraFastFaceRecognitionService();
    }
    return UltraFastFaceRecognitionService.instance;
  }

  private constructor() {
    this.loadStoredDescriptors();
  }

  /**
   * Initialize only essential models for maximum speed
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('Loading ultra-fast face models...');
      const startTime = Date.now();

      // Load only the absolute minimum required models
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
        faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
        faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
      ]);

      this.isInitialized = true;
      const loadTime = Date.now() - startTime;
      console.log(`Ultra-fast models loaded in ${loadTime}ms`);
    } catch (error) {
      console.log('Failed to load ultra-fast models:', error);
      throw new Error('Ultra-fast face recognition initialization failed');
    }
  }

  /**
   * Load stored face descriptors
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

      console.log(
        `Loaded ${this.faceDescriptors.size} ultra-fast face descriptors`
      );
    } catch (error) {
      console.log('No existing ultra-fast descriptors found, starting fresh');
    }
  }

  /**
   * Ultra-fast image processing - minimal quality, maximum speed
   */
  private async processImageBuffer(imageBuffer: Buffer): Promise<Image> {
    try {
      const startTime = Date.now();

      // ULTRA-FAST: Smallest possible size with fastest settings
      const processedBuffer = await sharp(imageBuffer)
        .resize(160, 160, {
          fit: 'cover',
          kernel: sharp.kernel.nearest, // Fastest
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

      const img = new Image();
      img.src = processedBuffer;

      const processTime = Date.now() - startTime;
      console.log(`Ultra-fast image processed in ${processTime}ms`);

      return img;
    } catch (error) {
      console.log('Ultra-fast image processing error:', error);
      throw new Error('Failed to process image ultra-fast');
    }
  }

  /**
   * Ultra-fast face detection - minimal features
   */
  private async detectFaceUltraFast(image: Image): Promise<any> {
    try {
      const startTime = Date.now();

      // ULTRA-FAST: Face detection with minimal landmarks for descriptor
      const detection = await faceapi
        .detectSingleFace(
          image as any,
          new faceapi.SsdMobilenetv1Options({
            minConfidence: this.minConfidence,
            maxResults: 1,
          })
        )
        .withFaceLandmarks()
        .withFaceDescriptor();

      const detectTime = Date.now() - startTime;
      console.log(`Ultra-fast detection completed in ${detectTime}ms`);

      return detection;
    } catch (error) {
      console.log('Ultra-fast detection error:', error);
      return null;
    }
  }

  /**
   * Minimal quality validation for maximum speed
   */
  private validateFaceQuality(detection: any): {
    valid: boolean;
    message?: string;
  } {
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
  async registerUserFace(
    userId: string,
    imageBuffer: Buffer
  ): Promise<{ success: boolean; message: string }> {
    if (!this.isInitialized) {
      throw new Error('Ultra-fast face recognition service not initialized');
    }

    try {
      const totalStartTime = Date.now();

      const image = await this.processImageBuffer(imageBuffer);
      const detection = await this.detectFaceUltraFast(image);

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

      if (!this.faceDescriptors.has(userId)) {
        this.faceDescriptors.set(userId, []);
      }

      this.faceDescriptors.get(userId)!.push(faceDescriptor);

      // Keep only the last 2 descriptors per user (reduced for speed)
      const userDescriptors = this.faceDescriptors.get(userId)!;
      if (userDescriptors.length > 2) {
        userDescriptors.sort(
          (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
        );
        this.faceDescriptors.set(userId, userDescriptors.slice(0, 2));
      }

      // Save asynchronously without waiting
      setImmediate(() => this.saveDescriptors().catch(console.error));

      const totalTime = Date.now() - totalStartTime;
      console.log(
        `Ultra-fast registration completed in ${totalTime}ms for user ${userId}`
      );

      return { success: true, message: 'Face registered ultra-fast' };
    } catch (error) {
      console.log('Ultra-fast registration error:', error);
      return { success: false, message: 'Ultra-fast registration failed' };
    }
  }

  /**
   * Ultra-fast face authentication
   */
  async authenticateUser(imageBuffer: Buffer): Promise<AuthResult> {
    if (!this.isInitialized) {
      throw new Error('Ultra-fast face recognition service not initialized');
    }

    try {
      const totalStartTime = Date.now();

      const image = await this.processImageBuffer(imageBuffer);

      const detection = await this.detectFaceUltraFast(image);

      console.log(detection, 'detection');

      const validation = this.validateFaceQuality(detection);

      console.log(validation, 'validation');
      if (!validation.valid) {
        return { success: false, message: validation.message! };
      }

      const inputDescriptor = detection.descriptor;
      let bestMatch: { userId: string; distance: number } | null = null;

      console.log(this.faceDescriptors.entries(), 'entries');

      // Ultra-fast comparison with early exit
      for (const [userId, descriptors] of this.faceDescriptors.entries()) {
        for (const stored of descriptors) {
          const distance = faceapi.euclideanDistance(
            inputDescriptor,
            stored.descriptor
          );

          if (distance < this.maxDistance) {
            if (!bestMatch || distance < bestMatch.distance) {
              bestMatch = { userId, distance };
              // Early exit if we find a very good match
              if (distance < 0.4) break;
            }
          }
        }
        // Early exit if we found a good match
        if (bestMatch && bestMatch.distance < 0.4) break;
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
        `Ultra-fast authentication completed in ${totalTime}ms for user ${
          bestMatch.userId
        } with confidence: ${confidence.toFixed(1)}%`
      );

      return {
        success: true,
        userId: bestMatch.userId,
        confidence: Math.round(confidence),
        message: 'Face authenticated ultra-fast',
      };
    } catch (error) {
      console.log('Ultra-fast authentication error:', error);
      return { success: false, message: 'Ultra-fast authentication failed' };
    }
  }

  /**
   * Save descriptors asynchronously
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

      console.log('Ultra-fast descriptors saved');
    } catch (error) {
      console.log('Failed to save ultra-fast descriptors:', error);
    }
  }

  /**
   * Delete user's face data
   */
  async deleteUserFace(userId: string): Promise<boolean> {
    try {
      const deleted = this.faceDescriptors.delete(userId);
      if (deleted) {
        setImmediate(() => this.saveDescriptors().catch(console.error));
        console.log(`Deleted ultra-fast face data for user ${userId}`);
      }
      return deleted;
    } catch (error) {
      console.log('Ultra-fast deletion error:', error);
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
}

// Export ultra-fast singleton instance
export const ultraFastFaceService =
  UltraFastFaceRecognitionService.getInstance();

// Initialize on startup
ultraFastFaceService.initialize().catch((error) => {
  console.log('Failed to initialize ultra-fast face recognition:', error);
});
