import {
  VoiceCommand,
  VoiceConfig,
  VoiceRecognitionResult,
  VoiceError,
  VoiceErrorCode,
  VoiceEventHandler,
  VoiceSecurityContext,
  VoiceCommandResponse,
} from '../types/voice.types';
import { voiceCommandProcessor } from './voiceCommandProcessor.service';

export class VoiceRecognitionService {
  private static instance: VoiceRecognitionService;
  private recognition: SpeechRecognition | null = null;
  private isInitialized = false;
  private isListening = false;
  private config: VoiceConfig;
  private securityContext: VoiceSecurityContext;
  private retryCount = 0;
  private maxRetries = 3;
  private initializationAttempts = 0;
  private maxInitializationAttempts = 3;
  private lastError?: VoiceError;
  private errorRecoveryTimeout?: NodeJS.Timeout;

  // Event handlers
  private onResultHandler?: VoiceEventHandler<VoiceRecognitionResult>;
  private onErrorHandler?: VoiceEventHandler<VoiceError>;
  private onStartHandler?: VoiceEventHandler<void>;
  private onEndHandler?: VoiceEventHandler<void>;
  private onCommandHandler?: VoiceEventHandler<VoiceCommand>;
  private onCommandResponseHandler?: VoiceEventHandler<VoiceCommandResponse>;

  // Command processing settings
  private enableCommandProcessing = true;
  private autoExecuteCommands = false;
  private processingMode: 'static' | 'dynamic' | 'hybrid' = 'static';
  private dynamicProcessor?: any; // Future: dynamic speech processor

  private constructor() {
    this.config = this.getDefaultConfig();
    this.securityContext = this.getDefaultSecurityContext();
  }

  static getInstance(): VoiceRecognitionService {
    if (!VoiceRecognitionService.instance) {
      VoiceRecognitionService.instance = new VoiceRecognitionService();
    }
    return VoiceRecognitionService.instance;
  }

  /**
   * Initialize the voice recognition service with retry logic
   */
  async initialize(
    config?: Partial<VoiceConfig>,
    securityContext?: VoiceSecurityContext
  ): Promise<boolean> {
    this.initializationAttempts++;

    try {
      // Clear any previous error recovery timeout
      if (this.errorRecoveryTimeout) {
        clearTimeout(this.errorRecoveryTimeout);
        this.errorRecoveryTimeout = undefined;
      }

      // Check browser support
      if (!this.isSpeechRecognitionSupported()) {
        throw new VoiceError(
          'Speech recognition is not supported in this browser',
          VoiceErrorCode.NOT_SUPPORTED
        );
      }

      // Update configuration
      if (config) {
        this.config = { ...this.config, ...config };
      }

      if (securityContext) {
        this.securityContext = securityContext;
      }

      // Request microphone permission with retry logic
      await this.requestMicrophonePermissionWithRetry();

      // Initialize speech recognition
      this.setupSpeechRecognition();

      this.isInitialized = true;
      this.initializationAttempts = 0; // Reset on success
      this.lastError = undefined;
      console.log('Voice recognition service initialized successfully');
      return true;
    } catch (error) {
      const voiceError =
        error instanceof VoiceError
          ? error
          : new VoiceError(
              'Failed to initialize voice recognition',
              VoiceErrorCode.RECOGNITION_ERROR,
              error
            );

      this.lastError = voiceError;
      console.error(
        `Failed to initialize voice recognition (attempt ${this.initializationAttempts}/${this.maxInitializationAttempts}):`,
        error
      );

      // Retry initialization if we haven't exceeded max attempts
      if (this.initializationAttempts < this.maxInitializationAttempts) {
        console.log(
          `Retrying initialization in ${this.initializationAttempts * 2} seconds...`
        );

        this.errorRecoveryTimeout = setTimeout(() => {
          this.initialize(config, securityContext);
        }, this.initializationAttempts * 2000); // Exponential backoff

        return false;
      }

      this.handleError(voiceError);
      return false;
    }
  }

  /**
   * Start listening for voice commands
   */
  startListening(): boolean {
    if (!this.isInitialized || !this.recognition) {
      this.handleError(
        new VoiceError(
          'Voice recognition not initialized',
          VoiceErrorCode.NOT_SUPPORTED
        )
      );
      return false;
    }

    if (this.isListening) {
      console.warn('Voice recognition is already listening');
      return true;
    }

    try {
      // Enhanced secure connection check for better browser compatibility
      if (!this.isSecureContext()) {
        throw new VoiceError(
          'Voice recognition requires HTTPS or localhost. Current protocol: ' +
            location.protocol,
          VoiceErrorCode.SECURITY_ERROR
        );
      }

      // Reset recognition state before starting
      this.setupSpeechRecognition();

      // Add additional error handling for browser-specific issues
      this.recognition.start();
      this.isListening = true;
      this.onStartHandler?.();
      return true;
    } catch (error) {
      // Enhanced error handling for different browser scenarios
      const errorMessage = this.getBrowserSpecificErrorMessage(error);
      this.handleError(
        new VoiceError(errorMessage, VoiceErrorCode.RECOGNITION_ERROR, error)
      );
      return false;
    }
  }

  /**
   * Stop listening for voice commands
   */
  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
      this.onEndHandler?.();
    }
  }

  /**
   * Toggle listening state
   */
  toggleListening(): boolean {
    if (this.isListening) {
      this.stopListening();
      return false;
    } else {
      return this.startListening();
    }
  }

  /**
   * Check if currently listening
   */
  getIsListening(): boolean {
    return this.isListening;
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<VoiceConfig>): void {
    this.config = { ...this.config, ...newConfig };
    if (this.recognition) {
      this.applyConfigToRecognition();
    }
  }

  /**
   * Update security context
   */
  updateSecurityContext(context: VoiceSecurityContext): void {
    this.securityContext = context;
  }

  /**
   * Set event handlers
   */
  setEventHandlers(handlers: {
    onResult?: VoiceEventHandler<VoiceRecognitionResult>;
    onError?: VoiceEventHandler<VoiceError>;
    onStart?: VoiceEventHandler<void>;
    onEnd?: VoiceEventHandler<void>;
    onCommand?: VoiceEventHandler<VoiceCommand>;
    onCommandResponse?: VoiceEventHandler<VoiceCommandResponse>;
  }): void {
    this.onResultHandler = handlers.onResult;
    this.onErrorHandler = handlers.onError;
    this.onStartHandler = handlers.onStart;
    this.onEndHandler = handlers.onEnd;
    this.onCommandHandler = handlers.onCommand;
    this.onCommandResponseHandler = handlers.onCommandResponse;
  }

  /**
   * Configure command processing
   */
  setCommandProcessing(options: {
    enabled?: boolean;
    autoExecute?: boolean;
    mode?: 'static' | 'dynamic' | 'hybrid';
    dynamicProcessor?: any;
  }): void {
    this.enableCommandProcessing =
      options.enabled ?? this.enableCommandProcessing;
    this.autoExecuteCommands = options.autoExecute ?? this.autoExecuteCommands;
    this.processingMode = options.mode ?? this.processingMode;

    if (options.dynamicProcessor) {
      this.dynamicProcessor = options.dynamicProcessor;
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): VoiceConfig {
    return { ...this.config };
  }

  /**
   * Get security context
   */
  getSecurityContext(): VoiceSecurityContext {
    return { ...this.securityContext };
  }

  /**
   * Get the last error that occurred
   */
  getLastError(): VoiceError | undefined {
    return this.lastError;
  }

  /**
   * Check if the service is in error recovery mode
   */
  isInErrorRecovery(): boolean {
    return this.errorRecoveryTimeout !== undefined;
  }

  /**
   * Force retry initialization
   */
  async retryInitialization(
    config?: Partial<VoiceConfig>,
    securityContext?: VoiceSecurityContext
  ): Promise<boolean> {
    // Clear any existing recovery timeout
    if (this.errorRecoveryTimeout) {
      clearTimeout(this.errorRecoveryTimeout);
      this.errorRecoveryTimeout = undefined;
    }

    // Reset initialization attempts
    this.initializationAttempts = 0;
    this.lastError = undefined;

    return this.initialize(config, securityContext);
  }

  /**
   * Check if speech recognition is supported
   */
  private isSpeechRecognitionSupported(): boolean {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  }

  /**
   * Enhanced secure context check for better browser compatibility
   */
  private isSecureContext(): boolean {
    // Check for HTTPS
    if (location.protocol === 'https:') {
      return true;
    }

    // Check for localhost variants
    const hostname = location.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname.endsWith('.localhost')
    ) {
      return true;
    }

    // Check for file protocol (for local development)
    if (location.protocol === 'file:') {
      return true;
    }

    // Check if browser reports secure context (modern browsers)
    if (typeof window.isSecureContext !== 'undefined') {
      return window.isSecureContext;
    }

    return false;
  }

  /**
   * Get browser-specific error messages for better user experience
   */
  private getBrowserSpecificErrorMessage(error: any): string {
    const userAgent = navigator.userAgent.toLowerCase();
    const isBrave = userAgent.includes('brave') || (navigator as any).brave;
    const isChrome =
      userAgent.includes('chrome') && !userAgent.includes('edge');
    const isFirefox = userAgent.includes('firefox');
    const isSafari =
      userAgent.includes('safari') && !userAgent.includes('chrome');

    let baseMessage = 'Failed to start voice recognition';

    if (error instanceof VoiceError) {
      return error.message;
    }

    if (typeof error === 'string') {
      baseMessage = error;
    } else if (error?.message) {
      baseMessage = error.message;
    }

    // Browser-specific guidance
    if (isBrave) {
      return `${baseMessage}. Brave browser detected: Please ensure you're using HTTPS and that voice recognition is enabled in Brave's privacy settings. You may need to allow "Use Google services for messaging" in brave://settings/privacy.`;
    } else if (isFirefox) {
      return `${baseMessage}. Firefox detected: Please ensure you're using HTTPS and that media.webspeech.recognition.enable is set to true in about:config.`;
    } else if (isSafari) {
      return `${baseMessage}. Safari detected: Voice recognition support may be limited. Please ensure you're using the latest version of Safari and HTTPS.`;
    } else if (isChrome) {
      return `${baseMessage}. Chrome detected: Please ensure you're using HTTPS and have granted microphone permissions.`;
    }

    return `${baseMessage}. Please ensure you're using HTTPS, have granted microphone permissions, and are using a supported browser.`;
  }

  /**
   * Get network error message with browser-specific guidance
   */
  private getNetworkErrorMessage(): string {
    const userAgent = navigator.userAgent.toLowerCase();
    const isBrave = userAgent.includes('brave') || (navigator as any).brave;

    if (isBrave) {
      return "Network error in Brave browser. Please check: 1) You're using HTTPS or localhost, 2) 'Use Google services for messaging' is enabled in brave://settings/privacy, 3) Your internet connection is stable.";
    }

    return "Network error: Please check your internet connection and ensure you're using HTTPS or localhost. Some browsers require additional privacy settings to be configured.";
  }

  /**
   * Get permission error message with browser-specific guidance
   */
  private getPermissionErrorMessage(): string {
    const userAgent = navigator.userAgent.toLowerCase();
    const isBrave = userAgent.includes('brave') || (navigator as any).brave;
    const isFirefox = userAgent.includes('firefox');

    if (isBrave) {
      return "Microphone access denied in Brave. Please: 1) Click the microphone icon in the address bar, 2) Allow microphone access, 3) Ensure 'Use Google services for messaging' is enabled in brave://settings/privacy.";
    } else if (isFirefox) {
      return 'Microphone access denied in Firefox. Please allow microphone permissions and ensure media.webspeech.recognition.enable is set to true in about:config.';
    }

    return 'Microphone access denied. Please allow microphone permissions in your browser settings and try again.';
  }

  /**
   * Get service not allowed error message with browser-specific guidance
   */
  private getServiceNotAllowedErrorMessage(): string {
    const userAgent = navigator.userAgent.toLowerCase();
    const isBrave = userAgent.includes('brave') || (navigator as any).brave;

    if (isBrave) {
      return "Speech recognition service not allowed in Brave. Please ensure you're using HTTPS and enable 'Use Google services for messaging' in brave://settings/privacy.";
    }

    return 'Speech recognition service not allowed. Please use HTTPS or localhost and ensure your browser supports the Web Speech API.';
  }

  /**
   * Request microphone permission with retry logic
   */
  private async requestMicrophonePermissionWithRetry(): Promise<void> {
    let attempts = 0;
    const maxAttempts = 2;

    while (attempts < maxAttempts) {
      try {
        await this.requestMicrophonePermission();
        return; // Success
      } catch (error) {
        attempts++;

        if (attempts >= maxAttempts) {
          throw error; // Re-throw the last error
        }

        // Wait before retrying
        await new Promise((resolve) => setTimeout(resolve, 1000));
        console.log(
          `Retrying microphone permission request (attempt ${attempts + 1}/${maxAttempts})`
        );
      }
    }
  }

  /**
   * Request microphone permission
   */
  private async requestMicrophonePermission(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the stream immediately as we only needed permission
      stream.getTracks().forEach((track) => track.stop());
    } catch (error) {
      throw new VoiceError(
        'Microphone permission denied',
        VoiceErrorCode.PERMISSION_DENIED,
        error
      );
    }
  }

  /**
   * Setup speech recognition instance
   */
  private setupSpeechRecognition(): void {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();

    this.applyConfigToRecognition();
    this.setupEventListeners();
  }

  /**
   * Apply configuration to speech recognition
   */
  private applyConfigToRecognition(): void {
    if (!this.recognition) return;

    this.recognition.continuous = this.config.continuous;
    this.recognition.interimResults = this.config.interimResults;
    this.recognition.lang = this.config.language;
    this.recognition.maxAlternatives = this.config.maxAlternatives;
  }

  /**
   * Setup event listeners for speech recognition
   */
  private setupEventListeners(): void {
    if (!this.recognition) return;

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[event.results.length - 1];
      const transcript = result[0].transcript.trim();
      const confidence = result[0].confidence;

      const voiceResult: VoiceRecognitionResult = {
        transcript,
        confidence,
        isFinal: result.isFinal,
        alternatives: Array.from(result).map((alt) => ({
          transcript: alt.transcript,
          confidence: alt.confidence,
        })),
      };

      // Call the original result handler
      this.onResultHandler?.(voiceResult);

      // Process command if enabled and confidence is high enough
      if (
        this.enableCommandProcessing &&
        result.isFinal &&
        confidence >= this.config.confidenceThreshold
      ) {
        this.processVoiceCommand(transcript, confidence);
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      let errorMessage = `Speech recognition error: ${event.error}`;
      let errorCode = VoiceErrorCode.RECOGNITION_ERROR;

      // Provide specific error messages for common issues with browser-specific guidance
      switch (event.error) {
        case 'network':
          errorMessage = this.getNetworkErrorMessage();
          errorCode = VoiceErrorCode.NETWORK_ERROR;
          break;
        case 'not-allowed':
          errorMessage = this.getPermissionErrorMessage();
          errorCode = VoiceErrorCode.PERMISSION_DENIED;
          break;
        case 'no-speech':
          errorMessage =
            'No speech detected. Please speak clearly and try again';
          errorCode = VoiceErrorCode.NO_SPEECH;
          break;
        case 'audio-capture':
          errorMessage =
            'Audio capture failed. Please check your microphone and try again';
          errorCode = VoiceErrorCode.AUDIO_CAPTURE_ERROR;
          break;
        case 'service-not-allowed':
          errorMessage = this.getServiceNotAllowedErrorMessage();
          errorCode = VoiceErrorCode.NOT_SUPPORTED;
          break;
        case 'aborted':
          // Don't treat aborted as an error (user stopped listening)
          this.isListening = false;
          return;
        default:
          errorMessage = this.getBrowserSpecificErrorMessage(event.error);
      }

      const error = new VoiceError(errorMessage, errorCode, event);

      // Handle network errors with retry logic
      if (event.error === 'network' && this.retryCount < this.maxRetries) {
        this.retryCount++;
        console.log(
          `Voice recognition network error, retrying... (${this.retryCount}/${this.maxRetries})`
        );

        // Wait a bit before retrying with exponential backoff
        setTimeout(() => {
          this.isListening = false;
          this.startListening();
        }, 1000 * this.retryCount);

        return;
      }

      // Reset retry count on non-network errors or max retries reached
      this.retryCount = 0;
      this.isListening = false;
      this.handleError(error);
    };

    this.recognition.onstart = () => {
      this.isListening = true;
      this.onStartHandler?.();
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.onEndHandler?.();
    };
  }

  /**
   * Handle errors
   */
  private handleError(error: VoiceError): void {
    console.error('Voice recognition error:', error);
    this.onErrorHandler?.(error);
  }

  /**
   * Get default configuration
   */
  private getDefaultConfig(): VoiceConfig {
    return {
      isEnabled: true,
      language: 'en-US',
      continuous: true,
      interimResults: true,
      maxAlternatives: 3,
      confidenceThreshold: 0.7,
      voiceFeedback: true,
      hotwordActivation: true,
      hotwords: ['hey app', 'voice command', 'listen'],
    };
  }

  /**
   * Get default security context
   */
  private getDefaultSecurityContext(): VoiceSecurityContext {
    return {
      deviceFingerprint: '',
      sessionId: '',
      riskScore: 0,
      isVoiceEnabled: false,
    };
  }

  /**
   * Process voice command through the appropriate processor based on mode
   */
  private async processVoiceCommand(
    transcript: string,
    confidence: number
  ): Promise<void> {
    try {
      console.log(
        `Processing voice command: "${transcript}" (confidence: ${confidence}, mode: ${this.processingMode})`
      );

      let response: VoiceCommandResponse;

      switch (this.processingMode) {
        case 'static':
          // Use static command processor
          response = await voiceCommandProcessor.processCommand(
            transcript,
            confidence,
            this.securityContext
          );
          break;

        case 'dynamic':
          // Use dynamic processor (future implementation)
          if (this.dynamicProcessor) {
            response = await this.dynamicProcessor.processCommand(
              transcript,
              confidence,
              this.securityContext
            );
          } else {
            throw new Error('Dynamic processor not configured');
          }
          break;

        case 'hybrid':
          // Try static first, fall back to dynamic
          response = await voiceCommandProcessor.processCommand(
            transcript,
            confidence,
            this.securityContext
          );

          // If static processing fails and dynamic processor is available
          if (!response.success && this.dynamicProcessor) {
            console.log(
              'Static processing failed, trying dynamic processor...'
            );
            response = await this.dynamicProcessor.processCommand(
              transcript,
              confidence,
              this.securityContext
            );
          }
          break;

        default:
          throw new Error(`Unknown processing mode: ${this.processingMode}`);
      }

      // Create a VoiceCommand object for the handlers
      const voiceCommand: VoiceCommand = {
        id: this.generateCommandId(),
        command: transcript,
        intent: response.action || { action: 'unknown' as any },
        confidence,
        timestamp: new Date(),
        userId: this.securityContext.userId,
        deviceFingerprint: this.securityContext.deviceFingerprint,
      };

      // Notify command handler
      this.onCommandHandler?.(voiceCommand);

      // Notify command response handler
      this.onCommandResponseHandler?.(response);

      // Log successful command processing
      console.log('Voice command processed successfully:', {
        command: transcript,
        intent: response.action,
        success: response.success,
      });
    } catch (error) {
      console.error('Error processing voice command:', error);

      // Create error response
      const errorResponse: VoiceCommandResponse = {
        success: false,
        message: 'Failed to process voice command',
        feedback: {
          type: 'error',
          message: "Sorry, I couldn't process that command. Please try again.",
          shouldSpeak: true,
        },
      };

      this.onCommandResponseHandler?.(errorResponse);
    }
  }

  /**
   * Generate a unique command ID
   */
  private generateCommandId(): string {
    return `voice_cmd_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    this.stopListening();

    // Clear any pending error recovery timeout
    if (this.errorRecoveryTimeout) {
      clearTimeout(this.errorRecoveryTimeout);
      this.errorRecoveryTimeout = undefined;
    }

    this.recognition = null;
    this.isInitialized = false;
    this.initializationAttempts = 0;
    this.retryCount = 0;
    this.lastError = undefined;

    // Clear all event handlers
    this.onResultHandler = undefined;
    this.onErrorHandler = undefined;
    this.onStartHandler = undefined;
    this.onEndHandler = undefined;
    this.onCommandHandler = undefined;
    this.onCommandResponseHandler = undefined;
  }
}

// Global type declarations for Speech Recognition API
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }

  interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    maxAlternatives: number;
    start(): void;
    stop(): void;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
    onstart: (() => void) | null;
    onend: (() => void) | null;
  }

  interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList;
  }

  interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message?: string;
  }

  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }

  interface SpeechRecognitionResult {
    readonly length: number;
    readonly isFinal: boolean;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }

  interface SpeechRecognitionAlternative {
    readonly transcript: string;
    readonly confidence: number;
  }
}

export const voiceRecognitionService = VoiceRecognitionService.getInstance();
