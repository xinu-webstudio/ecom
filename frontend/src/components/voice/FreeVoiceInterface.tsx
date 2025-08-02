import React, { useState, useEffect } from 'react';
import {
  useFreeVoiceRecognition,
  useFreeVoiceCommands,
  useFreeTextToSpeech,
  useFreeNLP,
} from '../../hooks/useFreeVoiceRecognition';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

interface FreeVoiceInterfaceProps {
  isActive: boolean;
  onToggle: () => void;
}

interface VoiceCommand {
  intent: string;
  entities: Array<{ type: string; value: string }>;
  confidence: number;
}

export const FreeVoiceInterface: React.FC<FreeVoiceInterfaceProps> = ({
  isActive,
  onToggle,
}) => {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>('');
  const [useLocalProcessing, setUseLocalProcessing] = useState(false);

  const {
    transcript,
    confidence,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error,
  } = useFreeVoiceRecognition({
    continuous: false,
    interimResults: true,
  });

  const { processVoiceCommand, isProcessing } = useFreeVoiceCommands();
  const {
    speak,
    stop: stopSpeaking,
    isSpeaking,
    voices,
  } = useFreeTextToSpeech();
  const { processLocalCommand } = useFreeNLP();

  useEffect(() => {
    if (transcript && confidence > 0.7) {
      handleVoiceCommand(transcript);
      resetTranscript();
    }
  }, [transcript, confidence]);

  const handleVoiceCommand = async (command: string) => {
    setLastCommand(command);

    try {
      let result: VoiceCommand;

      if (useLocalProcessing) {
        // Use local NLP processing (100% FREE)
        result = processLocalCommand(command);
        await executeCommand(result);
      } else {
        // Use backend processing (still free but requires server)
        const backendResult = await processVoiceCommand(command);
        if (backendResult) {
          await executeCommand(backendResult);
        }
      }
    } catch (error) {
      console.error('Voice command error:', error);
      speak('Sorry, I could not process that command.');
    }
  };

  const executeCommand = async (command: VoiceCommand) => {
    const { intent, entities } = command;

    switch (intent) {
      case 'navigate':
        await handleNavigation(entities);
        break;

      case 'search':
        await handleSearch(entities);
        break;

      case 'add_to_cart':
        await handleAddToCart(entities);
        break;

      case 'checkout':
        await handleCheckout();
        break;

      case 'view_cart':
        await handleViewCart();
        break;

      case 'view_orders':
        await handleViewOrders();
        break;

      case 'help':
        await handleHelp();
        break;

      default:
        speak(
          'I did not understand that command. Please try again or say "help" for available commands.'
        );
    }
  };

  const handleNavigation = async (
    entities: Array<{ type: string; value: string }>
  ) => {
    const pageEntity = entities.find((e) => e.type === 'page');

    if (!pageEntity) {
      speak('Which page would you like to navigate to?');
      return;
    }

    const page = pageEntity.value.toLowerCase();
    let route = '/';

    switch (page) {
      case 'home':
      case 'dashboard':
        route = '/';
        break;
      case 'products':
      case 'inventory':
        route = '/product-management';
        break;
      case 'orders':
        route = '/order-management';
        break;
      case 'customers':
        route = '/customer-management';
        break;
      case 'reports':
        route = '/reports';
        break;
      case 'profile':
        route = '/profile';
        break;
      default:
        speak(`I don't know how to navigate to ${page}`);
        return;
    }

    navigate(route);
    speak(`Navigating to ${page}`);
  };

  const handleSearch = async (
    entities: Array<{ type: string; value: string }>
  ) => {
    const searchEntity = entities.find((e) => e.type === 'search_term');

    if (!searchEntity) {
      speak('What would you like to search for?');
      return;
    }

    const searchTerm = searchEntity.value;
    speak(`Searching for ${searchTerm}`);

    // Navigate to search results or trigger search
    navigate(`/product-management?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleAddToCart = async (
    entities: Array<{ type: string; value: string }>
  ) => {
    const productEntity = entities.find((e) => e.type === 'product');
    const quantityEntity = entities.find((e) => e.type === 'quantity');

    if (!productEntity) {
      speak('Which product would you like to add to cart?');
      return;
    }

    const product = productEntity.value;
    const quantity = quantityEntity ? parseInt(quantityEntity.value) : 1;

    speak(`Adding ${quantity} ${product} to cart`);
    // Here you would implement the actual add to cart functionality
  };

  const handleCheckout = async () => {
    speak('Proceeding to checkout');
    navigate('/checkout');
  };

  const handleViewCart = async () => {
    speak('Opening your cart');
    navigate('/cart');
  };

  const handleViewOrders = async () => {
    speak('Opening your orders');
    navigate('/order-management');
  };

  const handleHelp = async () => {
    const helpText = `
      Here are some voice commands you can use:
      - Say "navigate to" or "go to" followed by: dashboard, products, orders, customers, or reports
      - Say "search for" followed by a product name
      - Say "add" followed by a product name "to cart"
      - Say "view cart" to see your shopping cart
      - Say "checkout" to proceed to checkout
      - Say "view orders" to see your order history
      - Say "help" to hear this message again
    `;
    speak(helpText);
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
      setIsListening(false);
    } else {
      startListening();
      setIsListening(true);
    }
  };

  const toggleProcessingMode = () => {
    setUseLocalProcessing(!useLocalProcessing);
    const mode = !useLocalProcessing ? 'local' : 'server';
    toast.info(`Switched to ${mode} processing mode`);
    speak(`Switched to ${mode} processing mode`);
  };

  if (!isSupported) {
    return (
      <div className="voice-interface-error">
        <p>Voice recognition is not supported in this browser.</p>
        <p>Please use Chrome, Edge, or Safari for voice features.</p>
      </div>
    );
  }

  return (
    <div className={`free-voice-interface ${isActive ? 'active' : ''}`}>
      <div className="voice-header">
        <h3>🎤 Free Voice Assistant</h3>
        <p>100% Free - No API costs!</p>
      </div>

      <div className="processing-mode-toggle">
        <label>
          <input
            type="checkbox"
            checked={useLocalProcessing}
            onChange={toggleProcessingMode}
          />
          Use Local Processing (Faster, More Private)
        </label>
      </div>

      <div className="voice-controls">
        <button
          onClick={toggleListening}
          className={`voice-button ${isListening ? 'listening' : ''}`}
          disabled={isProcessing}
        >
          {isListening ? (
            <span className="listening-indicator">🎤 Listening...</span>
          ) : (
            <span>🎤 Click to speak</span>
          )}
        </button>

        {isSpeaking && (
          <button onClick={stopSpeaking} className="stop-speaking-button">
            🔇 Stop Speaking
          </button>
        )}
      </div>

      {transcript && (
        <div className="transcript-display">
          <p>You said: "{transcript}"</p>
          {confidence && (
            <p className="confidence">
              Confidence: {Math.round(confidence * 100)}%
            </p>
          )}
        </div>
      )}

      {lastCommand && (
        <div className="last-command">
          <p>Last command: "{lastCommand}"</p>
        </div>
      )}

      {error && (
        <div className="error-display">
          <p>Error: {error}</p>
        </div>
      )}

      {isProcessing && (
        <div className="processing-indicator">
          <p>Processing command...</p>
        </div>
      )}

      <div className="voice-help">
        <button onClick={() => handleHelp()} className="help-button">
          ❓ Voice Commands Help
        </button>
      </div>

      <div className="voice-settings">
        <h4>Voice Settings</h4>
        <div className="voice-selection">
          <label>Voice: </label>
          <select
            onChange={(e) => {
              const voiceIndex = parseInt(e.target.value);
              // You can store this preference and use it in speak calls
            }}
          >
            {voices.map((voice, index) => (
              <option key={index} value={index}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="free-features">
        <h4>✅ Free Features Included:</h4>
        <ul>
          <li>🎤 Browser Speech Recognition</li>
          <li>🔊 Text-to-Speech</li>
          <li>🧠 Local NLP Processing</li>
          <li>🚀 Voice Navigation</li>
          <li>🛒 Voice Shopping Commands</li>
          <li>🔒 Privacy-First (Local Processing)</li>
        </ul>
      </div>

      <style>{`
        .free-voice-interface {
          max-width: 500px;
          margin: 0 auto;
          padding: 20px;
          border: 2px solid #4CAF50;
          border-radius: 10px;
          background: linear-gradient(135deg, #f0f8f0 0%, #e8f5e8 100%);
        }

        .voice-header {
          text-align: center;
          margin-bottom: 20px;
        }

        .voice-header h3 {
          color: #2E7D32;
          margin-bottom: 5px;
        }

        .voice-header p {
          color: #4CAF50;
          font-weight: bold;
          margin: 0;
        }

        .processing-mode-toggle {
          margin-bottom: 15px;
          text-align: center;
        }

        .processing-mode-toggle label {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
        }

        .voice-controls {
          display: flex;
          gap: 10px;
          justify-content: center;
          margin-bottom: 20px;
        }

        .voice-button {
          padding: 15px 30px;
          border: none;
          border-radius: 25px;
          font-size: 16px;
          cursor: pointer;
          background: #4CAF50;
          color: white;
          transition: all 0.3s ease;
        }

        .voice-button:hover {
          background: #45a049;
          transform: scale(1.05);
        }

        .voice-button.listening {
          background: #f44336;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }

        .stop-speaking-button {
          padding: 10px 20px;
          background: #ff9800;
          color: white;
          border: none;
          border-radius: 20px;
          cursor: pointer;
        }

        .transcript-display,
        .last-command,
        .error-display,
        .processing-indicator {
          background: white;
          padding: 10px;
          border-radius: 5px;
          margin-bottom: 10px;
          border-left: 4px solid #4CAF50;
        }

        .error-display {
          border-left-color: #f44336;
          background: #ffebee;
        }

        .confidence {
          font-size: 12px;
          color: #666;
        }

        .voice-help {
          text-align: center;
          margin: 20px 0;
        }

        .help-button {
          background: #2196F3;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 20px;
          cursor: pointer;
        }

        .voice-settings {
          margin: 20px 0;
        }

        .voice-settings h4 {
          margin-bottom: 10px;
          color: #2E7D32;
        }

        .voice-selection {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .voice-selection select {
          flex: 1;
          padding: 5px;
          border: 1px solid #ddd;
          border-radius: 3px;
        }

        .free-features {
          background: white;
          padding: 15px;
          border-radius: 8px;
          margin-top: 20px;
        }

        .free-features h4 {
          color: #2E7D32;
          margin-bottom: 10px;
        }

        .free-features ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .free-features li {
          padding: 5px 0;
          color: #4CAF50;
        }

        .voice-interface-error {
          text-align: center;
          padding: 20px;
          background: #ffebee;
          border: 1px solid #f44336;
          border-radius: 5px;
          color: #d32f2f;
        }
      `}</style>
    </div>
  );
};
