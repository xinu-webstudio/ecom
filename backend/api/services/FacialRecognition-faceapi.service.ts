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

export class MLFaceRecognitionService {
  private isInitialized = false;
  private faceDescriptors: Map<string, FaceDescriptor[]> = new Map();
  private readonly modelsPath = './models';
  private readonly descriptorsPath = './data/face_descriptors.json';
  private readonly minConfidence = 0.5;
  private readonly maxDistance = 0.6; // Lower = more strict matching

  constructor() {
    this.loadStoredDescriptors();
  }

  /**
   * Initialize face-api.js models
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('Loading face-api.js models...');

      // Load required models
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromDisk(this.modelsPath),
        faceapi.nets.faceLandmark68Net.loadFromDisk(this.modelsPath),
        faceapi.nets.faceRecognitionNet.loadFromDisk(this.modelsPath),
        faceapi.nets.ageGenderNet.loadFromDisk(this.modelsPath),
        faceapi.nets.faceExpressionNet.loadFromDisk(this.modelsPath),
      ]);

      this.isInitialized = true;
      console.log('Face-api.js models loaded successfully');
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
   * Save face descriptors to file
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

      // Ensure directory exists
      await fs.mkdir(path.dirname(this.descriptorsPath), { recursive: true });
      await fs.writeFile(this.descriptorsPath, JSON.stringify(toSave, null, 2));

      console.log('Face descriptors saved successfully');
    } catch (error) {
      console.log('Failed to save face descriptors:', error);
    }
  }

  /**
   * Process image buffer and return Canvas image
   */
  private async processImageBuffer(imageBuffer: Buffer): Promise<Image> {
    try {
      // Use Sharp to process and normalize the image
      const processedBuffer = await sharp(imageBuffer)
        .resize(640, 480, { fit: 'cover' })
        .jpeg({ quality: 90 })
        .toBuffer();

      // Create Canvas Image
      const img = new Image();
      img.src = processedBuffer;

      return img;
    } catch (error) {
      console.log('Image processing error:', error);
      throw new Error('Failed to process image');
    }
  }

  /**
   * Detect and analyze face in image
   */
  private async detectFace(image: Image): Promise<{
    detection: any;
    ageGender?: { age: number; gender: string; genderProbability: number };
    expressions?: faceapi.FaceExpressions;
  } | null> {
    try {
      // PERFORMANCE OPTIMIZATION: Single detection call with all features
      const detection = await faceapi
        .detectSingleFace(
          image as any,
          new faceapi.SsdMobilenetv1Options({
            minConfidence: this.minConfidence,
          })
        )
        .withFaceLandmarks()
        .withFaceDescriptor()
        .withAgeAndGender()
        .withFaceExpressions();

      if (!detection) {
        return null;
      }

      const response = {
        detection,
        ageGender:
          detection.age !== undefined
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
    } catch (error) {
      console.log('Face detection error:', error);
      return null;
    }
  }

  /**
   * Validate face quality for registration/authentication
   */
  private validateFaceQuality(
    detection: any,
    expressions?: faceapi.FaceExpressions
  ): { valid: boolean; message?: string } {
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
    const leftEyeCenter = leftEye.reduce(
      (acc: any, point: any) => ({
        x: acc.x + point.x / leftEye.length,
        y: acc.y + point.y / leftEye.length,
      }),
      { x: 0, y: 0 }
    );

    const rightEyeCenter = rightEye.reduce(
      (acc: any, point: any) => ({
        x: acc.x + point.x / rightEye.length,
        y: acc.y + point.y / rightEye.length,
      }),
      { x: 0, y: 0 }
    );

    const eyeAngle =
      (Math.abs(
        Math.atan2(
          rightEyeCenter.y - leftEyeCenter.y,
          rightEyeCenter.x - leftEyeCenter.x
        )
      ) *
        180) /
      Math.PI;

    if (eyeAngle > 15) {
      return { valid: false, message: 'Face is tilted too much' };
    }

    // Liveness check using expressions (if available)
    if (expressions) {
      const totalExpression = Object.values(expressions).reduce(
        (sum, val) => sum + val,
        0
      );
      if (totalExpression < 0.1) {
        return { valid: false, message: 'Image appears to be static/printed' };
      }
    }

    return { valid: true };
  }

  /**
   * Register a user's face
   */
  async registerUserFace(
    userId: string,
    imageBuffer: Buffer
  ): Promise<{ success: boolean; message: string }> {
    if (!this.isInitialized) {
      throw new Error('Face recognition service not initialized');
    }

    try {
      const image = await this.processImageBuffer(imageBuffer);
      const result = await this.detectFace(image);

      if (!result) {
        return { success: false, message: 'No face detected in image' };
      }

      const { detection, expressions } = result;

      // Validate face quality
      const validation = this.validateFaceQuality(detection, expressions);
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

      await this.saveDescriptors();

      console.log(`Face registered for user ${userId}`);
      return { success: true, message: 'Face registered successfully' };
    } catch (error) {
      console.log('Face registration error:', error);
      return { success: false, message: 'Face registration failed' };
    }
  }

  /**
   * Authenticate user by face
   */
  async authenticateUser(imageBuffer: Buffer): Promise<AuthResult> {
    if (!this.isInitialized) {
      throw new Error('Face recognition service not initialized');
    }

    try {
      const image = await this.processImageBuffer(imageBuffer);
      const result = await this.detectFace(image);

      if (!result) {
        return { success: false, message: 'No face detected in image' };
      }

      const { detection, expressions } = result;

      // Validate face quality
      const validation = this.validateFaceQuality(detection, expressions);
      if (!validation.valid) {
        return { success: false, message: validation.message! };
      }

      const inputDescriptor = detection.descriptor;
      let bestMatch: { userId: string; distance: number } | null = null;

      // Compare with all stored descriptors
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

      // Convert distance to confidence percentage (lower distance = higher confidence)
      const confidence = Math.max(
        0,
        (1 - bestMatch.distance / this.maxDistance) * 100
      );

      console.log(
        `Face authenticated for user ${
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
      console.log('Face authentication error:', error);
      return { success: false, message: 'Authentication failed' };
    }
  }

  /**
   * Delete user's face data
   */
  async deleteUserFace(userId: string): Promise<boolean> {
    try {
      const deleted = this.faceDescriptors.delete(userId);

      if (deleted) {
        await this.saveDescriptors();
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

// Usage example
export const mlFaceService = new MLFaceRecognitionService();

// Initialize on startup
mlFaceService.initialize().catch((error) => {
  console.log('Failed to initialize ML face recognition:', error);
});
