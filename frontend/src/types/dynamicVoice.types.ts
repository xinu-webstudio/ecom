// Future dynamic voice processing types
import {
  VoiceCommand,
  VoiceCommandResponse,
  VoiceSecurityContext,
  VoiceIntent,
} from './voice.types';

/**
 * Interface for dynamic speech processors
 * This will be implemented when migrating to dynamic speech recognition
 */
export interface DynamicVoiceProcessor {
  /**
   * Process a voice command dynamically
   */
  processCommand(
    transcript: string,
    confidence: number,
    context: VoiceSecurityContext
  ): Promise<VoiceCommandResponse>;

  /**
   * Train the processor with new commands
   */
  trainCommand(
    command: string,
    intent: VoiceIntent,
    examples: string[]
  ): Promise<boolean>;

  /**
   * Get processing capabilities
   */
  getCapabilities(): DynamicProcessorCapabilities;

  /**
   * Update processor configuration
   */
  updateConfig(config: DynamicProcessorConfig): void;
}

/**
 * Configuration for dynamic processors
 */
export interface DynamicProcessorConfig {
  // NLP Model settings
  modelUrl?: string;
  vocabularyUrl?: string;
  confidenceThreshold: number;
  maxSequenceLength: number;
  
  // Processing settings
  enableContextualUnderstanding: boolean;
  enableIntentLearning: boolean;
  enableEntityExtraction: boolean;
  
  // Performance settings
  batchSize: number;
  maxProcessingTime: number;
  
  // Fallback settings
  fallbackToStatic: boolean;
  staticProcessorWeight: number;
}

/**
 * Capabilities of a dynamic processor
 */
export interface DynamicProcessorCapabilities {
  supportsContextualUnderstanding: boolean;
  supportsIntentLearning: boolean;
  supportsEntityExtraction: boolean;
  supportsMultiLanguage: boolean;
  supportedLanguages: string[];
  maxCommandLength: number;
  processingLatency: number; // in milliseconds
}

/**
 * Training data for dynamic processors
 */
export interface VoiceTrainingData {
  command: string;
  intent: VoiceIntent;
  examples: string[];
  context?: Record<string, any>;
  metadata?: {
    difficulty: 'easy' | 'medium' | 'hard';
    category: string;
    tags: string[];
  };
}

/**
 * Result from dynamic processing
 */
export interface DynamicProcessingResult extends VoiceCommandResponse {
  processingMode: 'dynamic' | 'hybrid';
  processingTime: number;
  confidence: number;
  alternativeIntents?: Array<{
    intent: VoiceIntent;
    confidence: number;
  }>;
  contextUsed?: Record<string, any>;
}

/**
 * Context for dynamic processing
 */
export interface DynamicProcessingContext extends VoiceSecurityContext {
  conversationHistory?: VoiceCommand[];
  userPreferences?: Record<string, any>;
  applicationState?: Record<string, any>;
  temporalContext?: {
    timeOfDay: string;
    dayOfWeek: string;
    recentActions: string[];
  };
}

/**
 * Interface for NLP-based processors (TensorFlow.js, etc.)
 */
export interface NLPVoiceProcessor extends DynamicVoiceProcessor {
  /**
   * Load pre-trained model
   */
  loadModel(modelUrl: string): Promise<boolean>;

  /**
   * Extract entities from text
   */
  extractEntities(text: string): Promise<Array<{
    entity: string;
    value: string;
    confidence: number;
    start: number;
    end: number;
  }>>;

  /**
   * Classify intent
   */
  classifyIntent(text: string): Promise<Array<{
    intent: string;
    confidence: number;
  }>>;

  /**
   * Generate embeddings for text
   */
  generateEmbedding(text: string): Promise<Float32Array>;
}

/**
 * Interface for cloud-based processors
 */
export interface CloudVoiceProcessor extends DynamicVoiceProcessor {
  /**
   * Configure API credentials
   */
  setApiCredentials(credentials: {
    apiKey: string;
    endpoint: string;
    region?: string;
  }): void;

  /**
   * Process with cloud service
   */
  processWithCloud(
    transcript: string,
    context: DynamicProcessingContext
  ): Promise<DynamicProcessingResult>;
}

/**
 * Migration utilities for transitioning from static to dynamic
 */
export interface VoiceMigrationUtils {
  /**
   * Convert static command mappings to training data
   */
  convertStaticToTrainingData(
    staticMappings: Map<string, any>
  ): VoiceTrainingData[];

  /**
   * Validate dynamic processor compatibility
   */
  validateProcessorCompatibility(
    processor: DynamicVoiceProcessor
  ): Promise<{
    compatible: boolean;
    issues: string[];
    recommendations: string[];
  }>;

  /**
   * Migrate user data from static to dynamic system
   */
  migrateUserData(
    userId: string,
    staticData: any
  ): Promise<DynamicProcessingContext>;
}

/**
 * Factory for creating dynamic processors
 */
export interface DynamicProcessorFactory {
  /**
   * Create a processor based on type
   */
  createProcessor(
    type: 'tensorflow' | 'cloud' | 'hybrid',
    config: DynamicProcessorConfig
  ): Promise<DynamicVoiceProcessor>;

  /**
   * Get available processor types
   */
  getAvailableProcessors(): Array<{
    type: string;
    name: string;
    description: string;
    capabilities: DynamicProcessorCapabilities;
  }>;
}

/**
 * Performance monitoring for dynamic processors
 */
export interface ProcessorPerformanceMonitor {
  /**
   * Track processing metrics
   */
  trackProcessing(
    transcript: string,
    processingTime: number,
    success: boolean,
    confidence: number
  ): void;

  /**
   * Get performance statistics
   */
  getStatistics(): {
    averageProcessingTime: number;
    successRate: number;
    averageConfidence: number;
    totalProcessed: number;
    errorRate: number;
  };

  /**
   * Get recommendations for optimization
   */
  getOptimizationRecommendations(): string[];
}

// Export utility types
export type ProcessorType = 'static' | 'dynamic' | 'hybrid';
export type ProcessingMode = 'offline' | 'online' | 'mixed';
export type ConfidenceLevel = 'low' | 'medium' | 'high';

// Configuration presets for common use cases
export const DynamicProcessorPresets = {
  // High accuracy, slower processing
  highAccuracy: {
    confidenceThreshold: 0.9,
    enableContextualUnderstanding: true,
    enableIntentLearning: true,
    enableEntityExtraction: true,
    maxProcessingTime: 5000,
    fallbackToStatic: true,
  },
  
  // Fast processing, lower accuracy
  fastProcessing: {
    confidenceThreshold: 0.7,
    enableContextualUnderstanding: false,
    enableIntentLearning: false,
    enableEntityExtraction: true,
    maxProcessingTime: 1000,
    fallbackToStatic: true,
  },
  
  // Balanced approach
  balanced: {
    confidenceThreshold: 0.8,
    enableContextualUnderstanding: true,
    enableIntentLearning: false,
    enableEntityExtraction: true,
    maxProcessingTime: 2000,
    fallbackToStatic: true,
  },
} as const;
