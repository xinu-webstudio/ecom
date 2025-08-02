import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';

// Type declarations for Web Speech API
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

// Use the global SpeechRecognitionEvent interface from voice recognition service

// Extend Window interface for Web Speech API
// Use the types from our voice recognition service
// No need to redeclare here as they're already declared globally

interface VoiceRecognitionConfig {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
}

interface UseVoiceRecognitionReturn {
  isListening: boolean;
  transcript: string;
  confidence: number;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  error: string | null;
}

export const useFreeVoiceRecognition = (
  config: VoiceRecognitionConfig = {}
): UseVoiceRecognitionReturn => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const isSupported =
    'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;

  const {
    language = 'en-US',
    continuous = false,
    interimResults = true,
    maxAlternatives = 1,
  } = config;

  useEffect(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser');
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.maxAlternatives = maxAlternatives;

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const transcriptPart = result[0].transcript;

        if (result.isFinal) {
          finalTranscript += transcriptPart;
          setConfidence(result[0].confidence);
        } else {
          interimTranscript += transcriptPart;
        }
      }

      setTranscript(finalTranscript || interimTranscript);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);

      if (event.error === 'not-allowed') {
        toast.error(
          'Microphone access denied. Please allow microphone access.'
        );
      } else if (event.error === 'no-speech') {
        toast.warning('No speech detected. Please try again.');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [language, continuous, interimResults, maxAlternatives, isSupported]);

  const startListening = useCallback(() => {
    if (!isSupported) {
      toast.error('Speech recognition is not supported in this browser');
      return;
    }

    if (recognitionRef.current && !isListening) {
      setTranscript('');
      setError(null);
      recognitionRef.current.start();
    }
  }, [isListening, isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setConfidence(0);
    setError(null);
  }, []);

  return {
    isListening,
    transcript,
    confidence,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error,
  };
};

// Free voice command processor hook
export const useFreeVoiceCommands = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  const processVoiceCommand = useCallback(async (transcript: string) => {
    setIsProcessing(true);

    try {
      const response = await fetch('/api/v1/en/voice/process-command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ transcript }),
      });

      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error('Voice command processing error:', error);
      toast.error('Failed to process voice command');
      return null;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    processVoiceCommand,
    isProcessing,
  };
};

// Free text-to-speech hook using browser's SpeechSynthesis API
export const useFreeTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported] = useState('speechSynthesis' in window);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (isSupported) {
      const loadVoices = () => {
        setVoices(speechSynthesis.getVoices());
      };

      loadVoices();
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [isSupported]);

  const speak = useCallback(
    (
      text: string,
      options?: {
        rate?: number;
        pitch?: number;
        volume?: number;
        voiceIndex?: number;
      }
    ) => {
      if (!isSupported) {
        toast.error('Text-to-speech is not supported in this browser');
        return;
      }

      // Cancel any ongoing speech
      speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      if (options) {
        utterance.rate = options.rate || 1;
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume || 1;

        if (options.voiceIndex !== undefined && voices[options.voiceIndex]) {
          utterance.voice = voices[options.voiceIndex];
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        toast.error('Text-to-speech error');
      };

      speechSynthesis.speak(utterance);
    },
    [isSupported, voices]
  );

  const stop = useCallback(() => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const getVoices = useCallback(() => {
    return voices;
  }, [voices]);

  return {
    speak,
    stop,
    getVoices,
    isSpeaking,
    isSupported,
    voices,
  };
};

// Local NLP processing hook (FREE)
export const useFreeNLP = () => {
  const processLocalCommand = useCallback((text: string) => {
    const lowerText = text.toLowerCase();

    // Simple intent recognition
    let intent = 'unknown';
    const entities: Array<{ type: string; value: string }> = [];

    // Navigation intents
    if (
      lowerText.includes('go to') ||
      lowerText.includes('navigate') ||
      lowerText.includes('open')
    ) {
      intent = 'navigate';

      const pageKeywords = [
        'dashboard',
        'products',
        'orders',
        'customers',
        'reports',
        'profile',
        'inventory',
        'home',
      ];
      pageKeywords.forEach((page) => {
        if (lowerText.includes(page)) {
          entities.push({ type: 'page', value: page });
        }
      });
    }

    // Search intents
    else if (
      lowerText.includes('search') ||
      lowerText.includes('find') ||
      lowerText.includes('look for')
    ) {
      intent = 'search';

      if (lowerText.includes('search for')) {
        const searchTerm = text.replace(/.*search for\s+/i, '').trim();
        if (searchTerm) {
          entities.push({ type: 'search_term', value: searchTerm });
        }
      }
    }

    // Cart intents
    else if (
      lowerText.includes('add to cart') ||
      lowerText.includes('buy') ||
      lowerText.includes('purchase')
    ) {
      intent = 'add_to_cart';

      // Extract product names (simple word extraction)
      const words = text.split(' ');
      const productWords = words.filter(
        (word) =>
          word.length > 3 &&
          ![
            'add',
            'to',
            'cart',
            'buy',
            'purchase',
            'the',
            'and',
            'or',
          ].includes(word.toLowerCase())
      );

      if (productWords.length > 0) {
        entities.push({ type: 'product', value: productWords.join(' ') });
      }
    }

    // Other intents
    else if (lowerText.includes('checkout') || lowerText.includes('pay')) {
      intent = 'checkout';
    } else if (
      lowerText.includes('view cart') ||
      lowerText.includes('show cart')
    ) {
      intent = 'view_cart';
    } else if (lowerText.includes('help') || lowerText.includes('commands')) {
      intent = 'help';
    }

    // Calculate simple confidence
    const confidence = intent === 'unknown' ? 0.3 : 0.8;

    return {
      intent,
      entities,
      confidence,
      transcript: text,
    };
  }, []);

  return {
    processLocalCommand,
  };
};
