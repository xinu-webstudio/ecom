import { config } from 'dotenv';

config();

export const aiConfig = {
  // Azure Cognitive Services
  azure: {
    speechKey: process.env.AZURE_SPEECH_KEY || '',
    speechRegion: process.env.AZURE_SPEECH_REGION || 'eastus',
    faceApiKey: process.env.AZURE_FACE_API_KEY || '',
    faceApiEndpoint: process.env.AZURE_FACE_API_ENDPOINT || '',
    speechEndpoint: process.env.AZURE_SPEECH_ENDPOINT || ''
  },

  // OpenAI Configuration
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '1000'),
    temperature: parseFloat(process.env.OPENAI_TEMPERATURE || '0.1')
  },

  // Google Cloud Speech
  googleCloud: {
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID || '',
    keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE || '',
    speechApiKey: process.env.GOOGLE_SPEECH_API_KEY || ''
  },

  // AWS Configuration
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
    region: process.env.AWS_REGION || 'us-east-1',
    rekognitionEndpoint: process.env.AWS_REKOGNITION_ENDPOINT || ''
  },

  // Voice Recognition Settings
  voiceRecognition: {
    confidenceThreshold: parseFloat(process.env.VOICE_CONFIDENCE_THRESHOLD || '0.7'),
    maxRecordingDuration: parseInt(process.env.MAX_RECORDING_DURATION || '30'), // seconds
    supportedLanguages: (process.env.SUPPORTED_LANGUAGES || 'en-US,es-ES,fr-FR').split(','),
    defaultLanguage: process.env.DEFAULT_LANGUAGE || 'en-US'
  },

  // Facial Recognition Settings
  facialRecognition: {
    confidenceThreshold: parseFloat(process.env.FACIAL_CONFIDENCE_THRESHOLD || '0.6'),
    maxEnrollmentPhotos: parseInt(process.env.MAX_ENROLLMENT_PHOTOS || '5'),
    requireLiveness: process.env.REQUIRE_LIVENESS === 'true',
    maxAuthAttempts: parseInt(process.env.MAX_AUTH_ATTEMPTS || '3'),
    sessionTimeout: parseInt(process.env.FACIAL_SESSION_TIMEOUT || '3600') // seconds
  },

  // Security Settings
  security: {
    encryptionKey: process.env.BIOMETRIC_ENCRYPTION_KEY || '',
    saltRounds: parseInt(process.env.SALT_ROUNDS || '12'),
    tokenExpiry: process.env.TOKEN_EXPIRY || '24h',
    rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW || '900'), // 15 minutes
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100')
  },

  // Performance Settings
  performance: {
    cacheTimeout: parseInt(process.env.CACHE_TIMEOUT || '300'), // 5 minutes
    maxConcurrentRequests: parseInt(process.env.MAX_CONCURRENT_REQUESTS || '10'),
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '30000'), // 30 seconds
    enableCompression: process.env.ENABLE_COMPRESSION === 'true'
  },

  // Logging and Monitoring
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    enableVoiceLogging: process.env.ENABLE_VOICE_LOGGING === 'true',
    enableFacialLogging: process.env.ENABLE_FACIAL_LOGGING === 'true',
    retentionDays: parseInt(process.env.LOG_RETENTION_DAYS || '30')
  }
};

// Validation function
export const validateAIConfig = (): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Check required Azure keys
  if (!aiConfig.azure.speechKey) {
    errors.push('AZURE_SPEECH_KEY is required');
  }

  if (!aiConfig.azure.speechRegion) {
    errors.push('AZURE_SPEECH_REGION is required');
  }

  // Check OpenAI key
  if (!aiConfig.openai.apiKey) {
    errors.push('OPENAI_API_KEY is required');
  }

  // Check encryption key
  if (!aiConfig.security.encryptionKey) {
    errors.push('BIOMETRIC_ENCRYPTION_KEY is required for security');
  }

  // Validate thresholds
  if (aiConfig.voiceRecognition.confidenceThreshold < 0 || aiConfig.voiceRecognition.confidenceThreshold > 1) {
    errors.push('VOICE_CONFIDENCE_THRESHOLD must be between 0 and 1');
  }

  if (aiConfig.facialRecognition.confidenceThreshold < 0 || aiConfig.facialRecognition.confidenceThreshold > 1) {
    errors.push('FACIAL_CONFIDENCE_THRESHOLD must be between 0 and 1');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export default aiConfig;
