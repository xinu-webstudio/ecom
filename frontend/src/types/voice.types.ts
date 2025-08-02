// Voice system type definitions
export interface VoiceCommand {
  id: string;
  command: string;
  intent: VoiceIntent;
  confidence: number;
  timestamp: Date;
  userId?: string;
  deviceFingerprint?: string;
}

export interface VoiceIntent {
  action: VoiceAction;
  target?: string;
  parameters?: Record<string, any>;
  route?: string;
  formData?: Record<string, string>;
}

export enum VoiceAction {
  NAVIGATE = 'navigate',
  FILL_FORM = 'fill_form',
  CLICK_BUTTON = 'click_button',
  SEARCH = 'search',
  AUTHENTICATE = 'authenticate',
  READ_CONTENT = 'read_content',
  SCROLL = 'scroll',
  TOGGLE = 'toggle',
  SUBMIT = 'submit',
  CANCEL = 'cancel',
  HELP = 'help',
  REPEAT = 'repeat',
}

export interface VoiceConfig {
  isEnabled: boolean;
  language: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  confidenceThreshold: number;
  voiceFeedback: boolean;
  hotwordActivation: boolean;
  hotwords: string[];
}

export interface VoiceState {
  isListening: boolean;
  isProcessing: boolean;
  isEnabled: boolean;
  lastCommand?: VoiceCommand;
  error?: string;
  feedback?: string;
  config: VoiceConfig;
}

export interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  alternatives?: Array<{
    transcript: string;
    confidence: number;
  }>;
}

export interface VoiceSecurityContext {
  deviceFingerprint: string;
  userId?: string;
  sessionId: string;
  riskScore: number;
  isVoiceEnabled: boolean;
  voicePatterns?: VoicePattern[];
}

export interface VoicePattern {
  userId: string;
  voiceprint: Float32Array;
  confidence: number;
  createdAt: Date;
  lastUsed: Date;
}

export interface VoiceFeedback {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  shouldSpeak: boolean;
  duration?: number;
}

export interface VoiceCommandMapping {
  patterns: string[];
  intent: VoiceIntent;
  requiredAuth?: boolean;
  securityLevel?: 'low' | 'medium' | 'high';
  examples: string[];
}

export interface VoiceNavigationCommand {
  route: string;
  params?: Record<string, string>;
  requiresAuth?: boolean;
  confirmationRequired?: boolean;
}

export interface VoiceFormCommand {
  formId: string;
  fieldMappings: Record<string, string>;
  validationRules?: Record<string, (value: string) => boolean>;
  submitAfterFill?: boolean;
}

export interface VoiceButtonCommand {
  selector: string;
  confirmationRequired?: boolean;
  securityLevel?: 'low' | 'medium' | 'high';
}

// Voice logging interfaces for backend integration
export interface VoiceLogEntry {
  userId?: string;
  deviceFingerprint: string;
  command: string;
  intent: VoiceIntent;
  success: boolean;
  confidence: number;
  processingTime: number;
  securityContext: VoiceSecurityContext;
  timestamp: Date;
  error?: string;
}

// Integration with existing device management
export interface VoiceDeviceCapabilities {
  hasMicrophone: boolean;
  hasWebSpeechAPI: boolean;
  supportedLanguages: string[];
  audioQuality: 'low' | 'medium' | 'high';
  noiseLevel: number;
}

// TensorFlow.js integration types
export interface VoiceEmbedding {
  vector: Float32Array;
  confidence: number;
  processingTime: number;
}

export interface VoiceModelConfig {
  modelUrl: string;
  vocabularyUrl?: string;
  confidenceThreshold: number;
  maxSequenceLength: number;
  batchSize: number;
}

// Voice widget component props
export interface VoiceWidgetProps {
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
  size?: 'small' | 'medium' | 'large';
  theme?: 'light' | 'dark' | 'auto';
  showTranscript?: boolean;
  showFeedback?: boolean;
  minimizable?: boolean;
  draggable?: boolean;
}

// Voice context provider props
export interface VoiceContextProps {
  children: React.ReactNode;
  config?: Partial<VoiceConfig>;
  securityContext: VoiceSecurityContext;
  onCommand?: (command: VoiceCommand) => void;
  onError?: (error: string) => void;
  onStateChange?: (state: VoiceState) => void;
}

// API response types
export interface VoiceCommandResponse {
  success: boolean;
  message: string;
  action?: VoiceIntent;
  feedback?: VoiceFeedback;
  securityWarning?: string;
}

export interface VoiceCapabilitiesResponse {
  isSupported: boolean;
  capabilities: VoiceDeviceCapabilities;
  recommendedConfig: VoiceConfig;
  securityLevel: 'low' | 'medium' | 'high';
}

// Error types
export class VoiceError extends Error {
  constructor(
    message: string,
    public code: VoiceErrorCode,
    public context?: any
  ) {
    super(message);
    this.name = 'VoiceError';
  }
}

export enum VoiceErrorCode {
  NOT_SUPPORTED = 'NOT_SUPPORTED',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  RECOGNITION_ERROR = 'RECOGNITION_ERROR',
  PROCESSING_ERROR = 'PROCESSING_ERROR',
  SECURITY_ERROR = 'SECURITY_ERROR',
  COMMAND_NOT_FOUND = 'COMMAND_NOT_FOUND',
  AUTHENTICATION_REQUIRED = 'AUTHENTICATION_REQUIRED',
  NO_SPEECH = 'NO_SPEECH',
  AUDIO_CAPTURE_ERROR = 'AUDIO_CAPTURE_ERROR',
}

// Utility types
export type VoiceEventHandler<T = any> = (event: T) => void;
export type VoiceCommandHandler = (
  command: VoiceCommand
) => Promise<VoiceCommandResponse>;
export type VoiceSecurityValidator = (
  command: VoiceCommand,
  context: VoiceSecurityContext
) => boolean;
