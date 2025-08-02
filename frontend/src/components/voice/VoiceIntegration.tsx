import React, { useState, useEffect } from 'react';
import { VoiceProvider } from '../../contexts/VoiceContext';
import VoiceWidget from '../VoiceWidget/VoiceWidget';
import VoiceAccessibility from '../VoiceAccessibility/VoiceAccessibility';
import { VoiceEnabledForm } from './VoiceEnabledForm';
import VoiceDashboard from './VoiceDashboard';

interface VoiceIntegrationProps {
  mode?: 'widget' | 'dashboard' | 'form' | 'full';
  showWidget?: boolean;
  showAccessibility?: boolean;
  formFields?: Array<{
    name: string;
    label: string;
    type: 'text' | 'email' | 'number' | 'textarea';
    required?: boolean;
    placeholder?: string;
  }>;
  onFormSubmit?: (data: Record<string, any>) => void;
  userId?: string;
  deviceFingerprint?: string;
}

// Mock device info extraction (replace with your actual implementation)
const extractDeviceInfo = () => ({
  deviceFingerprint: 'device_' + Date.now(),
  deviceType: 'desktop' as const,
  platform: 'Windows',
  browser: { name: 'Chrome', version: '120.0' },
  ipAddress: '192.168.1.100',
  userAgent: navigator.userAgent,
  timestamp: new Date(),
  requestId: 'req_' + Math.random().toString(36).substr(2, 9)
});

const analyzeSecurityRisk = () => ({
  riskScore: 15,
  deviceTrustScore: 85,
  riskFactors: [],
  isVpn: false,
  isProxy: false,
  isTor: false,
  isKnownBot: false
});

export const VoiceIntegration: React.FC<VoiceIntegrationProps> = ({
  mode = 'widget',
  showWidget = true,
  showAccessibility = true,
  formFields,
  onFormSubmit,
  userId,
  deviceFingerprint
}) => {
  const [voiceStatus, setVoiceStatus] = useState<any>(null);

  // Create security context
  const deviceInfo = extractDeviceInfo();
  const securityMetrics = analyzeSecurityRisk();
  
  const securityContext = {
    deviceFingerprint: deviceFingerprint || deviceInfo.deviceFingerprint,
    userId: userId,
    sessionId: sessionStorage.getItem('sessionId') || 'session_' + Date.now(),
    riskScore: securityMetrics.riskScore,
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

  useEffect(() => {
    // Fetch voice status
    fetchVoiceStatus();
  }, []);

  const fetchVoiceStatus = async () => {
    try {
      const response = await fetch('/api/v1/voice/v2/status');
      if (response.ok) {
        const data = await response.json();
        setVoiceStatus(data.status);
      }
    } catch (error) {
      console.error('Failed to fetch voice status:', error);
    }
  };

  const handleVoiceCommand = (command: any) => {
    console.log('Voice command received:', command);
  };

  const handleVoiceError = (error: string) => {
    console.error('Voice error:', error);
  };

  const renderContent = () => {
    switch (mode) {
      case 'dashboard':
        return <VoiceDashboard />;
      
      case 'form':
        return formFields ? (
          <VoiceEnabledForm
            fields={formFields}
            onSubmit={onFormSubmit || (() => {})}
          />
        ) : (
          <div className="voice-error">
            <p>Form fields are required for form mode</p>
          </div>
        );
      
      case 'widget':
        return (
          <div className="voice-widget-container">
            <div className="voice-status-bar">
              <span className="status-indicator">
                🎤 Voice Control: {voiceStatus?.voiceEnabled ? 'Enabled' : 'Disabled'}
              </span>
              {voiceStatus && (
                <span className="device-info">
                  {voiceStatus.deviceType} | {voiceStatus.riskLevel} risk
                </span>
              )}
            </div>
          </div>
        );
      
      case 'full':
        return (
          <div className="voice-full-integration">
            <div className="voice-header">
              <h2>🎤 Voice-Controlled Interface</h2>
              <div className="voice-status">
                Status: {voiceStatus?.serviceHealth || 'Unknown'}
              </div>
            </div>
            
            <div className="voice-content">
              <div className="voice-info">
                <h3>Available Commands</h3>
                <ul>
                  <li>"Go to [page]" - Navigate to different pages</li>
                  <li>"Search for [item]" - Search for products or content</li>
                  <li>"Fill [field] with [value]" - Fill form fields</li>
                  <li>"Click [button]" - Click buttons and links</li>
                  <li>"Help" - Get voice command help</li>
                </ul>
              </div>
              
              <div className="voice-demo">
                <h3>Try Voice Commands</h3>
                <p>Click the voice widget in the bottom-right corner to start using voice commands.</p>
                <p>Say "help" to hear available commands.</p>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <VoiceProvider
      config={voiceConfig}
      securityContext={securityContext}
      onCommand={handleVoiceCommand}
      onError={handleVoiceError}
    >
      <div className="voice-integration">
        {renderContent()}
        
        {/* Always show widget unless explicitly disabled */}
        {showWidget && (
          <VoiceWidget
            position="bottom-right"
            size="medium"
            theme="auto"
            showTranscript={true}
            showFeedback={true}
            minimizable={true}
            draggable={false}
          />
        )}
        
        {/* Accessibility features */}
        {showAccessibility && (
          <VoiceAccessibility
            enableScreenReader={true}
            enableKeyboardShortcuts={true}
            enableHighContrast={false}
            announcePageChanges={true}
          />
        )}
      </div>

      <style>{`
        .voice-integration {
          position: relative;
          width: 100%;
        }

        .voice-widget-container {
          padding: 20px;
        }

        .voice-status-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8f9fa;
          padding: 10px 15px;
          border-radius: 6px;
          border-left: 4px solid #007bff;
          margin-bottom: 20px;
        }

        .status-indicator {
          font-weight: 500;
          color: #495057;
        }

        .device-info {
          font-size: 14px;
          color: #6c757d;
        }

        .voice-full-integration {
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }

        .voice-header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e9ecef;
        }

        .voice-header h2 {
          color: #333;
          margin-bottom: 10px;
        }

        .voice-status {
          color: #28a745;
          font-weight: 500;
        }

        .voice-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-bottom: 30px;
        }

        .voice-info, .voice-demo {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .voice-info h3, .voice-demo h3 {
          color: #495057;
          margin-bottom: 15px;
          border-bottom: 2px solid #007bff;
          padding-bottom: 5px;
        }

        .voice-info ul {
          list-style: none;
          padding: 0;
        }

        .voice-info li {
          padding: 8px 0;
          border-bottom: 1px solid #e9ecef;
          font-family: monospace;
          color: #6c757d;
        }

        .voice-info li:last-child {
          border-bottom: none;
        }

        .voice-demo p {
          color: #6c757d;
          line-height: 1.6;
          margin-bottom: 10px;
        }

        .voice-error {
          background: #f8d7da;
          color: #721c24;
          padding: 15px;
          border-radius: 6px;
          border: 1px solid #f5c6cb;
          text-align: center;
        }

        @media (max-width: 768px) {
          .voice-content {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          
          .voice-status-bar {
            flex-direction: column;
            gap: 10px;
            text-align: center;
          }
        }
      `}</style>
    </VoiceProvider>
  );
};

// Export convenience components for different use cases
export const VoiceWidgetOnly: React.FC<{ userId?: string }> = ({ userId }) => (
  <VoiceIntegration mode="widget" userId={userId} />
);

export const VoiceFormIntegration: React.FC<{
  fields: any[];
  onSubmit: (data: Record<string, any>) => void;
  userId?: string;
}> = ({ fields, onSubmit, userId }) => (
  <VoiceIntegration 
    mode="form" 
    formFields={fields} 
    onFormSubmit={onSubmit}
    userId={userId}
  />
);

export const VoiceDashboardIntegration: React.FC<{ userId?: string }> = ({ userId }) => (
  <VoiceIntegration mode="dashboard" userId={userId} />
);

export const VoiceFullIntegration: React.FC<{ userId?: string }> = ({ userId }) => (
  <VoiceIntegration mode="full" userId={userId} />
);

export default VoiceIntegration;
