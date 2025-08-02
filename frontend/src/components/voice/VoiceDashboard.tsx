import React, { useState, useEffect } from 'react';
import { useVoice } from '../../contexts/VoiceContext';
import VoiceWidget from '../VoiceWidget/VoiceWidget';
import { VoiceEnabledForm } from './VoiceEnabledForm';
import { useVoiceNavigation } from '../../hooks/useVoiceNavigation';

interface VoiceAnalytics {
  totalCommands: number;
  successRate: number;
  averageConfidence: number;
  mostUsedCommands: string[];
  deviceUsage: Record<string, number>;
  lastUsed: Date;
}

export const VoiceDashboard: React.FC = () => {
  const { state, updateConfig, speakFeedback } = useVoice();
  const { announceNavigationHelp, getAvailableCommands } = useVoiceNavigation();
  const [analytics, setAnalytics] = useState<VoiceAnalytics | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    fetchVoiceAnalytics();
  }, []);

  const fetchVoiceAnalytics = async () => {
    try {
      const response = await fetch('/api/v1/voice/v2/analytics', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Failed to fetch voice analytics:', error);
    }
  };

  const testVoiceCapabilities = async () => {
    try {
      const response = await fetch('/api/v1/voice/v2/capabilities');
      const data = await response.json();
      
      if (data.success) {
        speakFeedback(`Voice capabilities detected: ${data.capabilities.hasWebSpeechAPI ? 'Web Speech API supported' : 'Limited support'}. Browser: ${data.deviceSummary.browser}`);
      }
    } catch (error) {
      speakFeedback('Failed to test voice capabilities');
    }
  };

  const demoFormFields = [
    {
      name: 'name',
      label: 'Full Name',
      type: 'text' as const,
      required: true,
      placeholder: 'Enter your full name'
    },
    {
      name: 'email',
      label: 'Email Address',
      type: 'email' as const,
      required: true,
      placeholder: 'Enter your email'
    },
    {
      name: 'phone',
      label: 'Phone Number',
      type: 'text' as const,
      placeholder: 'Enter your phone number'
    },
    {
      name: 'message',
      label: 'Message',
      type: 'textarea' as const,
      placeholder: 'Enter your message'
    }
  ];

  const handleDemoSubmit = (data: Record<string, any>) => {
    console.log('Demo form submitted:', data);
    speakFeedback('Demo form submitted successfully!');
  };

  return (
    <div className="voice-dashboard">
      <div className="dashboard-header">
        <h1>🎤 Voice Control Dashboard</h1>
        <p>Manage and monitor your voice-controlled interface</p>
      </div>

      {/* Voice Status */}
      <div className="status-section">
        <h2>Voice Status</h2>
        <div className="status-grid">
          <div className="status-card">
            <h3>Current Status</h3>
            <p className={`status ${state.isListening ? 'listening' : 'ready'}`}>
              {state.isListening ? '🎤 Listening' : '⏸️ Ready'}
            </p>
            {state.lastCommand && (
              <p className="last-command">
                Last: "{state.lastCommand.command}"
              </p>
            )}
          </div>

          <div className="status-card">
            <h3>Configuration</h3>
            <p>Language: {state.config.language}</p>
            <p>Confidence: {state.config.confidenceThreshold}</p>
            <p>Feedback: {state.config.voiceFeedback ? 'Enabled' : 'Disabled'}</p>
          </div>

          <div className="status-card">
            <h3>Quick Actions</h3>
            <button onClick={testVoiceCapabilities} className="action-btn">
              Test Capabilities
            </button>
            <button onClick={announceNavigationHelp} className="action-btn">
              Voice Help
            </button>
            <button onClick={() => setShowSettings(!showSettings)} className="action-btn">
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* Analytics */}
      {analytics && (
        <div className="analytics-section">
          <h2>Voice Analytics</h2>
          <div className="analytics-grid">
            <div className="metric-card">
              <h3>Total Commands</h3>
              <p className="metric-value">{analytics.totalCommands}</p>
            </div>
            <div className="metric-card">
              <h3>Success Rate</h3>
              <p className="metric-value">{(analytics.successRate * 100).toFixed(1)}%</p>
            </div>
            <div className="metric-card">
              <h3>Avg Confidence</h3>
              <p className="metric-value">{(analytics.averageConfidence * 100).toFixed(1)}%</p>
            </div>
          </div>

          {analytics.mostUsedCommands.length > 0 && (
            <div className="popular-commands">
              <h3>Most Used Commands</h3>
              <ul>
                {analytics.mostUsedCommands.map((command, index) => (
                  <li key={index}>{command}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="settings-section">
          <h2>Voice Settings</h2>
          <div className="settings-form">
            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={state.config.voiceFeedback}
                  onChange={(e) => updateConfig({ voiceFeedback: e.target.checked })}
                />
                Enable Voice Feedback
              </label>
            </div>

            <div className="setting-item">
              <label>
                Confidence Threshold: {state.config.confidenceThreshold}
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.1"
                  value={state.config.confidenceThreshold}
                  onChange={(e) => updateConfig({ confidenceThreshold: parseFloat(e.target.value) })}
                />
              </label>
            </div>

            <div className="setting-item">
              <label>
                Language:
                <select
                  value={state.config.language}
                  onChange={(e) => updateConfig({ language: e.target.value })}
                >
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                  <option value="es-ES">Spanish</option>
                  <option value="fr-FR">French</option>
                  <option value="de-DE">German</option>
                </select>
              </label>
            </div>

            <div className="setting-item">
              <label>
                <input
                  type="checkbox"
                  checked={state.config.continuous}
                  onChange={(e) => updateConfig({ continuous: e.target.checked })}
                />
                Continuous Listening
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Available Commands */}
      <div className="commands-section">
        <h2>Available Voice Commands</h2>
        <div className="commands-grid">
          <div className="command-category">
            <h3>Navigation</h3>
            <ul>
              <li>"Go to dashboard"</li>
              <li>"Open products"</li>
              <li>"Show cart"</li>
              <li>"Navigate to settings"</li>
            </ul>
          </div>

          <div className="command-category">
            <h3>Form Control</h3>
            <ul>
              <li>"Fill name with John Doe"</li>
              <li>"Enter email"</li>
              <li>"Set phone number"</li>
              <li>"Submit form"</li>
            </ul>
          </div>

          <div className="command-category">
            <h3>General</h3>
            <ul>
              <li>"Help"</li>
              <li>"Stop listening"</li>
              <li>"Repeat"</li>
              <li>"Cancel"</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Demo Section */}
      <div className="demo-section">
        <h2>Voice Form Demo</h2>
        <button 
          onClick={() => setShowDemo(!showDemo)} 
          className="demo-toggle-btn"
        >
          {showDemo ? 'Hide Demo' : 'Show Demo'}
        </button>

        {showDemo && (
          <div className="demo-container">
            <p>Try the voice-enabled form below. Click "Start Voice Mode" to fill the form using voice commands.</p>
            <VoiceEnabledForm
              fields={demoFormFields}
              onSubmit={handleDemoSubmit}
            />
          </div>
        )}
      </div>

      {/* Voice Widget */}
      <VoiceWidget 
        position="bottom-right"
        size="medium"
        showTranscript={true}
        showFeedback={true}
        minimizable={true}
      />

      <style>{`
        .voice-dashboard {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .dashboard-header {
          text-align: center;
          margin-bottom: 30px;
        }

        .dashboard-header h1 {
          color: #333;
          margin-bottom: 10px;
        }

        .status-section, .analytics-section, .settings-section, 
        .commands-section, .demo-section {
          background: white;
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .status-grid, .analytics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-top: 15px;
        }

        .status-card, .metric-card {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 6px;
          border-left: 4px solid #007bff;
        }

        .status.listening {
          color: #28a745;
          font-weight: bold;
        }

        .status.ready {
          color: #6c757d;
        }

        .last-command {
          font-style: italic;
          color: #666;
          margin-top: 5px;
        }

        .metric-value {
          font-size: 2em;
          font-weight: bold;
          color: #007bff;
          margin: 10px 0;
        }

        .action-btn, .demo-toggle-btn {
          background: #007bff;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          margin: 5px;
          font-size: 14px;
        }

        .action-btn:hover, .demo-toggle-btn:hover {
          background: #0056b3;
        }

        .settings-form {
          display: grid;
          gap: 15px;
          max-width: 500px;
        }

        .setting-item label {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 500;
        }

        .setting-item input[type="range"] {
          flex: 1;
          margin-left: 10px;
        }

        .setting-item select {
          padding: 5px;
          border-radius: 4px;
          border: 1px solid #ddd;
        }

        .commands-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-top: 15px;
        }

        .command-category {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 6px;
        }

        .command-category h3 {
          color: #495057;
          margin-bottom: 10px;
        }

        .command-category ul {
          list-style: none;
          padding: 0;
        }

        .command-category li {
          padding: 5px 0;
          border-bottom: 1px solid #e9ecef;
          font-family: monospace;
          color: #6c757d;
        }

        .demo-container {
          margin-top: 20px;
          padding: 20px;
          background: #f8f9fa;
          border-radius: 6px;
        }

        .popular-commands {
          margin-top: 20px;
        }

        .popular-commands ul {
          list-style: none;
          padding: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .popular-commands li {
          background: #e9ecef;
          padding: 5px 10px;
          border-radius: 15px;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .voice-dashboard {
            padding: 10px;
          }
          
          .status-grid, .analytics-grid, .commands-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default VoiceDashboard;
