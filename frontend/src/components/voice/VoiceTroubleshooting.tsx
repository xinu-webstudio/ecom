import React, { useState, useEffect } from 'react';

interface VoiceTroubleshootingProps {
  error?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export const VoiceTroubleshooting: React.FC<VoiceTroubleshootingProps> = ({
  error,
  onRetry,
  onDismiss
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [troubleshootingSteps, setTroubleshootingSteps] = useState<string[]>([]);

  useEffect(() => {
    if (error) {
      setIsVisible(true);
      generateTroubleshootingSteps(error);
    }
  }, [error]);

  const generateTroubleshootingSteps = (errorMessage: string) => {
    const steps: string[] = [];

    if (errorMessage.includes('network')) {
      steps.push('Check your internet connection');
      steps.push('Ensure you are using HTTPS or localhost');
      steps.push('Try refreshing the page');
      steps.push('Check if your firewall is blocking the connection');
    } else if (errorMessage.includes('not-allowed') || errorMessage.includes('denied')) {
      steps.push('Click the microphone icon in your browser\'s address bar');
      steps.push('Select "Allow" for microphone permissions');
      steps.push('Refresh the page after granting permissions');
      steps.push('Check your browser\'s privacy settings');
    } else if (errorMessage.includes('no-speech')) {
      steps.push('Speak more clearly and loudly');
      steps.push('Check if your microphone is working');
      steps.push('Reduce background noise');
      steps.push('Try moving closer to your microphone');
    } else if (errorMessage.includes('audio-capture')) {
      steps.push('Check if your microphone is connected properly');
      steps.push('Test your microphone in other applications');
      steps.push('Try using a different microphone');
      steps.push('Check your audio drivers');
    } else if (errorMessage.includes('service-not-allowed')) {
      steps.push('Use HTTPS instead of HTTP');
      steps.push('Use localhost for development');
      steps.push('Check your browser\'s security settings');
    } else {
      steps.push('Try refreshing the page');
      steps.push('Check your browser compatibility');
      steps.push('Ensure microphone permissions are granted');
      steps.push('Try using a different browser');
    }

    setTroubleshootingSteps(steps);
  };

  const handleRetry = () => {
    setIsVisible(false);
    onRetry?.();
  };

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  const getBrowserInfo = () => {
    const userAgent = navigator.userAgent;
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
  };

  const isHTTPS = () => {
    return location.protocol === 'https:' || 
           location.hostname === 'localhost' || 
           location.hostname === '127.0.0.1';
  };

  const checkMicrophonePermission = async () => {
    try {
      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      return result.state;
    } catch {
      return 'unknown';
    }
  };

  if (!isVisible) return null;

  return (
    <div className="voice-troubleshooting-overlay">
      <div className="voice-troubleshooting-modal">
        <div className="troubleshooting-header">
          <h3>🎤 Voice Recognition Issue</h3>
          <button 
            className="close-btn"
            onClick={handleDismiss}
            aria-label="Close troubleshooting"
          >
            ×
          </button>
        </div>

        <div className="troubleshooting-content">
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>

          <div className="system-info">
            <h4>System Information</h4>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Browser:</span>
                <span className="info-value">{getBrowserInfo()}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Connection:</span>
                <span className={`info-value ${isHTTPS() ? 'secure' : 'insecure'}`}>
                  {isHTTPS() ? 'Secure (HTTPS/localhost)' : 'Insecure (HTTP)'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Speech API:</span>
                <span className={`info-value ${window.SpeechRecognition || window.webkitSpeechRecognition ? 'supported' : 'not-supported'}`}>
                  {window.SpeechRecognition || window.webkitSpeechRecognition ? 'Supported' : 'Not Supported'}
                </span>
              </div>
            </div>
          </div>

          <div className="troubleshooting-steps">
            <h4>Troubleshooting Steps</h4>
            <ol>
              {troubleshootingSteps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="browser-compatibility">
            <h4>Browser Compatibility</h4>
            <div className="compatibility-grid">
              <div className="browser-item supported">
                <span>✅ Chrome 25+</span>
              </div>
              <div className="browser-item supported">
                <span>✅ Edge 79+</span>
              </div>
              <div className="browser-item partial">
                <span>⚠️ Safari 14.1+</span>
              </div>
              <div className="browser-item partial">
                <span>⚠️ Firefox 49+ (Desktop only)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="troubleshooting-actions">
          <button 
            className="retry-btn"
            onClick={handleRetry}
          >
            🔄 Try Again
          </button>
          <button 
            className="dismiss-btn"
            onClick={handleDismiss}
          >
            Continue Without Voice
          </button>
        </div>
      </div>

      <style>{`
        .voice-troubleshooting-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          padding: 20px;
        }

        .voice-troubleshooting-modal {
          background: white;
          border-radius: 12px;
          max-width: 600px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }

        .troubleshooting-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e9ecef;
          background: #f8f9fa;
          border-radius: 12px 12px 0 0;
        }

        .troubleshooting-header h3 {
          margin: 0;
          color: #333;
          font-size: 18px;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #6c757d;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .close-btn:hover {
          background: #e9ecef;
          color: #333;
        }

        .troubleshooting-content {
          padding: 20px;
        }

        .error-message {
          background: #f8d7da;
          color: #721c24;
          padding: 12px;
          border-radius: 6px;
          margin-bottom: 20px;
          border: 1px solid #f5c6cb;
        }

        .system-info, .troubleshooting-steps, .browser-compatibility {
          margin-bottom: 20px;
        }

        .system-info h4, .troubleshooting-steps h4, .browser-compatibility h4 {
          margin: 0 0 10px 0;
          color: #495057;
          font-size: 16px;
        }

        .info-grid {
          display: grid;
          gap: 8px;
        }

        .info-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          background: #f8f9fa;
          border-radius: 4px;
        }

        .info-label {
          font-weight: 500;
          color: #6c757d;
        }

        .info-value {
          font-weight: 600;
        }

        .info-value.secure {
          color: #28a745;
        }

        .info-value.insecure {
          color: #dc3545;
        }

        .info-value.supported {
          color: #28a745;
        }

        .info-value.not-supported {
          color: #dc3545;
        }

        .troubleshooting-steps ol {
          margin: 0;
          padding-left: 20px;
        }

        .troubleshooting-steps li {
          margin-bottom: 8px;
          line-height: 1.5;
          color: #495057;
        }

        .compatibility-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 10px;
        }

        .browser-item {
          padding: 8px 12px;
          border-radius: 4px;
          text-align: center;
          font-size: 14px;
          font-weight: 500;
        }

        .browser-item.supported {
          background: #d4edda;
          color: #155724;
        }

        .browser-item.partial {
          background: #fff3cd;
          color: #856404;
        }

        .troubleshooting-actions {
          display: flex;
          gap: 10px;
          padding: 20px;
          border-top: 1px solid #e9ecef;
          background: #f8f9fa;
          border-radius: 0 0 12px 12px;
        }

        .retry-btn, .dismiss-btn {
          flex: 1;
          padding: 12px 20px;
          border: none;
          border-radius: 6px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }

        .retry-btn {
          background: #007bff;
          color: white;
        }

        .retry-btn:hover {
          background: #0056b3;
        }

        .dismiss-btn {
          background: #6c757d;
          color: white;
        }

        .dismiss-btn:hover {
          background: #545b62;
        }

        @media (max-width: 768px) {
          .voice-troubleshooting-overlay {
            padding: 10px;
          }
          
          .compatibility-grid {
            grid-template-columns: 1fr;
          }
          
          .troubleshooting-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default VoiceTroubleshooting;
