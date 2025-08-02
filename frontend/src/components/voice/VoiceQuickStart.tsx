import React from 'react';
import { VoiceProvider } from '../../contexts/VoiceContext';
import VoiceWidget from '../VoiceWidget/VoiceWidget';
import VoiceAccessibility from '../VoiceAccessibility/VoiceAccessibility';

interface VoiceQuickStartProps {
  userId?: string;
  showWidget?: boolean;
  showAccessibility?: boolean;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  size?: 'small' | 'medium' | 'large';
  theme?: 'light' | 'dark' | 'auto';
}

/**
 * VoiceQuickStart - Drop-in component to add voice control to any page
 * 
 * Usage:
 * ```tsx
 * import { VoiceQuickStart } from './components/voice';
 * 
 * function MyPage() {
 *   return (
 *     <div>
 *       <h1>My Page Content</h1>
 *       <VoiceQuickStart userId="user123" />
 *     </div>
 *   );
 * }
 * ```
 */
export const VoiceQuickStart: React.FC<VoiceQuickStartProps> = ({
  userId,
  showWidget = true,
  showAccessibility = true,
  position = 'bottom-right',
  size = 'medium',
  theme = 'auto'
}) => {
  // Create security context
  const securityContext = {
    deviceFingerprint: 'device_' + Date.now(),
    userId,
    sessionId: sessionStorage.getItem('sessionId') || 'session_' + Date.now(),
    riskScore: 15, // Default low risk
    isVoiceEnabled: true
  };

  // Voice configuration
  const voiceConfig = {
    isEnabled: true,
    language: 'en-US',
    continuous: true,
    interimResults: true,
    confidenceThreshold: 0.7,
    voiceFeedback: true,
    hotwordActivation: true,
    hotwords: ['hey app', 'voice command']
  };

  const handleVoiceCommand = (command: any) => {
    console.log('Voice command received:', command);
  };

  const handleVoiceError = (error: string) => {
    console.error('Voice error:', error);
  };

  return (
    <VoiceProvider
      config={voiceConfig}
      securityContext={securityContext}
      onCommand={handleVoiceCommand}
      onError={handleVoiceError}
    >
      {/* Voice Widget */}
      {showWidget && (
        <VoiceWidget
          position={position}
          size={size}
          theme={theme}
          showTranscript={true}
          showFeedback={true}
          minimizable={true}
          draggable={false}
        />
      )}
      
      {/* Accessibility Features */}
      {showAccessibility && (
        <VoiceAccessibility
          enableScreenReader={true}
          enableKeyboardShortcuts={true}
          enableHighContrast={false}
          announcePageChanges={true}
        />
      )}
    </VoiceProvider>
  );
};

/**
 * VoiceStatusIndicator - Shows current voice status
 */
export const VoiceStatusIndicator: React.FC = () => {
  const [status, setStatus] = React.useState<any>(null);

  React.useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch('/api/v1/voice/v2/status');
        if (response.ok) {
          const data = await response.json();
          setStatus(data.status);
        }
      } catch (error) {
        console.error('Failed to fetch voice status:', error);
      }
    };

    fetchStatus();
  }, []);

  if (!status) return null;

  return (
    <div className="voice-status-indicator">
      <div className="status-item">
        <span className="status-label">Voice Control:</span>
        <span className={`status-value ${status.voiceEnabled ? 'enabled' : 'disabled'}`}>
          {status.voiceEnabled ? 'Enabled' : 'Disabled'}
        </span>
      </div>
      <div className="status-item">
        <span className="status-label">Browser Support:</span>
        <span className={`status-value ${status.browserSupported ? 'supported' : 'limited'}`}>
          {status.browserSupported ? 'Full' : 'Limited'}
        </span>
      </div>
      <div className="status-item">
        <span className="status-label">Device:</span>
        <span className="status-value">{status.deviceType}</span>
      </div>

      <style>{`
        .voice-status-indicator {
          display: flex;
          gap: 15px;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 6px;
          border-left: 4px solid #007bff;
          font-size: 14px;
        }

        .status-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .status-label {
          font-weight: 500;
          color: #6c757d;
          font-size: 12px;
        }

        .status-value {
          font-weight: 600;
        }

        .status-value.enabled,
        .status-value.supported {
          color: #28a745;
        }

        .status-value.disabled,
        .status-value.limited {
          color: #dc3545;
        }

        @media (max-width: 768px) {
          .voice-status-indicator {
            flex-direction: column;
            gap: 8px;
          }
          
          .status-item {
            flex-direction: row;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

/**
 * VoiceCommandHelp - Shows available voice commands
 */
export const VoiceCommandHelp: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  const commands = [
    {
      category: 'Navigation',
      commands: [
        'Go to dashboard',
        'Open products',
        'Show cart',
        'Navigate to settings'
      ]
    },
    {
      category: 'Form Control',
      commands: [
        'Fill name with John',
        'Enter email',
        'Submit form',
        'Clear form'
      ]
    },
    {
      category: 'General',
      commands: [
        'Help',
        'Stop listening',
        'Repeat',
        'Cancel'
      ]
    }
  ];

  return (
    <div className="voice-command-help">
      <button 
        className="help-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title="Voice Command Help"
      >
        🎤 Voice Help
      </button>

      {isOpen && (
        <div className="help-panel">
          <div className="help-header">
            <h3>Available Voice Commands</h3>
            <button 
              className="close-btn"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>
          
          <div className="help-content">
            {commands.map((category, index) => (
              <div key={index} className="command-category">
                <h4>{category.category}</h4>
                <ul>
                  {category.commands.map((command, cmdIndex) => (
                    <li key={cmdIndex}>"{command}"</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="help-footer">
            <p>💡 Tip: Speak clearly and at a normal pace for best results.</p>
          </div>
        </div>
      )}

      <style>{`
        .voice-command-help {
          position: relative;
        }

        .help-toggle {
          background: #007bff;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: background-color 0.2s;
        }

        .help-toggle:hover {
          background: #0056b3;
        }

        .help-panel {
          position: absolute;
          top: 100%;
          right: 0;
          width: 320px;
          background: white;
          border: 1px solid #e9ecef;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 1000;
          margin-top: 5px;
        }

        .help-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px;
          border-bottom: 1px solid #e9ecef;
          background: #f8f9fa;
          border-radius: 8px 8px 0 0;
        }

        .help-header h3 {
          margin: 0;
          font-size: 16px;
          color: #333;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
          color: #6c757d;
          padding: 0;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .close-btn:hover {
          color: #333;
        }

        .help-content {
          padding: 15px;
          max-height: 300px;
          overflow-y: auto;
        }

        .command-category {
          margin-bottom: 20px;
        }

        .command-category:last-child {
          margin-bottom: 0;
        }

        .command-category h4 {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: #007bff;
          font-weight: 600;
        }

        .command-category ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .command-category li {
          padding: 4px 0;
          font-family: monospace;
          font-size: 13px;
          color: #6c757d;
          border-bottom: 1px solid #f8f9fa;
        }

        .command-category li:last-child {
          border-bottom: none;
        }

        .help-footer {
          padding: 10px 15px;
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
          border-radius: 0 0 8px 8px;
        }

        .help-footer p {
          margin: 0;
          font-size: 12px;
          color: #6c757d;
          font-style: italic;
        }

        @media (max-width: 768px) {
          .help-panel {
            width: 280px;
            right: -50px;
          }
        }
      `}</style>
    </div>
  );
};

export default VoiceQuickStart;
