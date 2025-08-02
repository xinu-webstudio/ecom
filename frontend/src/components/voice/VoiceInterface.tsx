import React, { useState, useEffect } from 'react';
import { useVoiceRecognition, useVoiceCommands, useTextToSpeech } from '../../hooks/useVoiceRecognition';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

interface VoiceInterfaceProps {
  isActive: boolean;
  onToggle: () => void;
}

interface VoiceCommand {
  intent: string;
  entities: Array<{ type: string; value: string }>;
  confidence: number;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ isActive, onToggle }) => {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>('');
  
  const {
    transcript,
    confidence,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error
  } = useVoiceRecognition({
    continuous: false,
    interimResults: true
  });

  const { processVoiceCommand, isProcessing } = useVoiceCommands();
  const { speak, stop: stopSpeaking, isSpeaking } = useTextToSpeech();

  useEffect(() => {
    if (transcript && confidence > 0.7) {
      handleVoiceCommand(transcript);
      resetTranscript();
    }
  }, [transcript, confidence]);

  const handleVoiceCommand = async (command: string) => {
    setLastCommand(command);
    
    try {
      const result = await processVoiceCommand(command);
      if (result) {
        await executeCommand(result);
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
        speak('I did not understand that command. Please try again.');
    }
  };

  const handleNavigation = async (entities: Array<{ type: string; value: string }>) => {
    const pageEntity = entities.find(e => e.type === 'page');
    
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

  const handleSearch = async (entities: Array<{ type: string; value: string }>) => {
    const searchEntity = entities.find(e => e.type === 'search_term');
    
    if (!searchEntity) {
      speak('What would you like to search for?');
      return;
    }

    const searchTerm = searchEntity.value;
    // Implement search functionality
    speak(`Searching for ${searchTerm}`);
    
    // Navigate to search results or trigger search
    navigate(`/product-management?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleAddToCart = async (entities: Array<{ type: string; value: string }>) => {
    const productEntity = entities.find(e => e.type === 'product');
    const quantityEntity = entities.find(e => e.type === 'quantity');
    
    if (!productEntity) {
      speak('Which product would you like to add to cart?');
      return;
    }

    const product = productEntity.value;
    const quantity = quantityEntity ? parseInt(quantityEntity.value) : 1;
    
    // Implement add to cart functionality
    speak(`Adding ${quantity} ${product} to cart`);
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
      Here are some commands you can use:
      - Navigate to dashboard, products, orders, customers, or reports
      - Search for products by saying "search for" followed by the product name
      - Add items to cart by saying "add" followed by the product name
      - View your cart or orders
      - Say "checkout" to proceed to checkout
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

  if (!isSupported) {
    return (
      <div className="voice-interface-error">
        <p>Voice recognition is not supported in this browser.</p>
      </div>
    );
  }

  return (
    <div className={`voice-interface ${isActive ? 'active' : ''}`}>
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
            <p className="confidence">Confidence: {Math.round(confidence * 100)}%</p>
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
    </div>
  );
};
