import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import {
  VoiceState,
  VoiceConfig,
  VoiceCommand,
  VoiceContextProps,
  VoiceSecurityContext,
  VoiceRecognitionResult,
  VoiceError,
  VoiceCommandResponse,
  VoiceFeedback
} from '../types/voice.types';
import { voiceRecognitionService } from '../services/voiceRecognition.service';
import { voiceCommandProcessor } from '../services/voiceCommandProcessor.service';

// Voice state management
interface VoiceContextState extends VoiceState {
  transcript: string;
  lastResponse?: VoiceCommandResponse;
}

type VoiceAction =
  | { type: 'SET_LISTENING'; payload: boolean }
  | { type: 'SET_PROCESSING'; payload: boolean }
  | { type: 'SET_ENABLED'; payload: boolean }
  | { type: 'SET_TRANSCRIPT'; payload: string }
  | { type: 'SET_LAST_COMMAND'; payload: VoiceCommand }
  | { type: 'SET_LAST_RESPONSE'; payload: VoiceCommandResponse }
  | { type: 'SET_ERROR'; payload: string | undefined }
  | { type: 'SET_FEEDBACK'; payload: string | undefined }
  | { type: 'UPDATE_CONFIG'; payload: Partial<VoiceConfig> }
  | { type: 'RESET_STATE' };

const initialState: VoiceContextState = {
  isListening: false,
  isProcessing: false,
  isEnabled: false,
  transcript: '',
  config: {
    isEnabled: true,
    language: 'en-US',
    continuous: true,
    interimResults: true,
    maxAlternatives: 3,
    confidenceThreshold: 0.7,
    voiceFeedback: true,
    hotwordActivation: true,
    hotwords: ['hey app', 'voice command', 'listen']
  }
};

function voiceReducer(state: VoiceContextState, action: VoiceAction): VoiceContextState {
  switch (action.type) {
    case 'SET_LISTENING':
      return { ...state, isListening: action.payload };
    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload };
    case 'SET_ENABLED':
      return { ...state, isEnabled: action.payload };
    case 'SET_TRANSCRIPT':
      return { ...state, transcript: action.payload };
    case 'SET_LAST_COMMAND':
      return { ...state, lastCommand: action.payload };
    case 'SET_LAST_RESPONSE':
      return { ...state, lastResponse: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_FEEDBACK':
      return { ...state, feedback: action.payload };
    case 'UPDATE_CONFIG':
      return { ...state, config: { ...state.config, ...action.payload } };
    case 'RESET_STATE':
      return { ...initialState, config: state.config };
    default:
      return state;
  }
}

// Context definition
interface VoiceContextValue {
  state: VoiceContextState;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  updateConfig: (config: Partial<VoiceConfig>) => void;
  processCommand: (transcript: string, confidence: number) => Promise<void>;
  clearError: () => void;
  clearFeedback: () => void;
  speakFeedback: (message: string) => void;
}

const VoiceContext = createContext<VoiceContextValue | undefined>(undefined);

// Voice Context Provider Component
export const VoiceProvider: React.FC<VoiceContextProps> = ({
  children,
  config: initialConfig,
  securityContext,
  onCommand,
  onError,
  onStateChange
}) => {
  const [state, dispatch] = useReducer(voiceReducer, {
    ...initialState,
    config: { ...initialState.config, ...initialConfig }
  });

  // Initialize voice recognition service
  useEffect(() => {
    const initializeVoice = async () => {
      try {
        const initialized = await voiceRecognitionService.initialize(
          state.config,
          securityContext
        );
        
        if (initialized) {
          dispatch({ type: 'SET_ENABLED', payload: true });
          
          // Set up event handlers
          voiceRecognitionService.setEventHandlers({
            onResult: handleVoiceResult,
            onError: handleVoiceError,
            onStart: () => dispatch({ type: 'SET_LISTENING', payload: true }),
            onEnd: () => dispatch({ type: 'SET_LISTENING', payload: false })
          });
        }
      } catch (error) {
        console.error('Failed to initialize voice recognition:', error);
        dispatch({ type: 'SET_ERROR', payload: 'Failed to initialize voice recognition' });
      }
    };

    initializeVoice();

    // Cleanup on unmount
    return () => {
      voiceRecognitionService.destroy();
    };
  }, []);

  // Handle voice recognition results
  const handleVoiceResult = useCallback(async (result: VoiceRecognitionResult) => {
    dispatch({ type: 'SET_TRANSCRIPT', payload: result.transcript });

    // Only process final results with sufficient confidence
    if (result.isFinal && result.confidence >= state.config.confidenceThreshold) {
      await processCommand(result.transcript, result.confidence);
    }
  }, [state.config.confidenceThreshold]);

  // Handle voice recognition errors
  const handleVoiceError = useCallback((error: VoiceError) => {
    dispatch({ type: 'SET_ERROR', payload: error.message });
    dispatch({ type: 'SET_LISTENING', payload: false });
    onError?.(error.message);
  }, [onError]);

  // Process voice commands
  const processCommand = useCallback(async (transcript: string, confidence: number) => {
    dispatch({ type: 'SET_PROCESSING', payload: true });
    
    try {
      const response = await voiceCommandProcessor.processCommand(
        transcript,
        confidence,
        securityContext
      );

      dispatch({ type: 'SET_LAST_RESPONSE', payload: response });

      // Create command object for logging
      const command: VoiceCommand = {
        id: `cmd_${Date.now()}`,
        command: transcript,
        intent: response.action || { action: 'unknown' as any },
        confidence,
        timestamp: new Date(),
        userId: securityContext.userId,
        deviceFingerprint: securityContext.deviceFingerprint
      };

      dispatch({ type: 'SET_LAST_COMMAND', payload: command });
      onCommand?.(command);

      // Handle feedback
      if (response.feedback) {
        dispatch({ type: 'SET_FEEDBACK', payload: response.feedback.message });
        
        if (response.feedback.shouldSpeak && state.config.voiceFeedback) {
          speakFeedback(response.feedback.message);
        }

        // Auto-clear feedback after duration
        if (response.feedback.duration) {
          setTimeout(() => {
            dispatch({ type: 'SET_FEEDBACK', payload: undefined });
          }, response.feedback.duration);
        }
      }

      // Handle errors
      if (!response.success) {
        dispatch({ type: 'SET_ERROR', payload: response.message });
      }

    } catch (error) {
      console.error('Error processing voice command:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to process voice command' });
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [securityContext, onCommand, state.config.voiceFeedback]);

  // Voice control functions
  const startListening = useCallback(() => {
    if (state.isEnabled) {
      voiceRecognitionService.startListening();
    }
  }, [state.isEnabled]);

  const stopListening = useCallback(() => {
    voiceRecognitionService.stopListening();
  }, []);

  const toggleListening = useCallback(() => {
    if (state.isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [state.isListening, startListening, stopListening]);

  const updateConfig = useCallback((newConfig: Partial<VoiceConfig>) => {
    dispatch({ type: 'UPDATE_CONFIG', payload: newConfig });
    voiceRecognitionService.updateConfig(newConfig);
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: undefined });
  }, []);

  const clearFeedback = useCallback(() => {
    dispatch({ type: 'SET_FEEDBACK', payload: undefined });
  }, []);

  const speakFeedback = useCallback((message: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      speechSynthesis.speak(utterance);
    }
  }, []);

  // Notify parent of state changes
  useEffect(() => {
    onStateChange?.(state);
  }, [state, onStateChange]);

  const contextValue: VoiceContextValue = {
    state,
    startListening,
    stopListening,
    toggleListening,
    updateConfig,
    processCommand,
    clearError,
    clearFeedback,
    speakFeedback
  };

  return (
    <VoiceContext.Provider value={contextValue}>
      {children}
    </VoiceContext.Provider>
  );
};

// Custom hook to use voice context
export const useVoice = (): VoiceContextValue => {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
};

// Custom hook for voice commands
export const useVoiceCommands = () => {
  const { state, processCommand } = useVoice();
  
  const executeCommand = useCallback(async (command: string) => {
    await processCommand(command, 1.0); // Max confidence for programmatic commands
  }, [processCommand]);

  return {
    isListening: state.isListening,
    isProcessing: state.isProcessing,
    lastCommand: state.lastCommand,
    lastResponse: state.lastResponse,
    executeCommand
  };
};

// Custom hook for voice feedback
export const useVoiceFeedback = () => {
  const { state, speakFeedback, clearFeedback } = useVoice();

  return {
    feedback: state.feedback,
    speakFeedback,
    clearFeedback,
    hasFeedback: !!state.feedback
  };
};

export default VoiceContext;
