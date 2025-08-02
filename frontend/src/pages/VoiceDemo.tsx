import React, { useState } from 'react';
import { 
  VoiceDashboard, 
  VoiceEnabledForm, 
  VoiceAdminPanel,
  VoiceIntegration,
  VoiceAPI,
  VoiceUtils
} from '../components/voice';

export const VoiceDemo: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<'dashboard' | 'form' | 'admin' | 'integration'>('dashboard');
  const [voiceStatus, setVoiceStatus] = useState<any>(null);

  // Demo form fields
  const demoFormFields = [
    {
      name: 'firstName',
      label: 'First Name',
      type: 'text' as const,
      required: true,
      placeholder: 'Enter your first name'
    },
    {
      name: 'lastName',
      label: 'Last Name',
      type: 'text' as const,
      required: true,
      placeholder: 'Enter your last name'
    },
    {
      name: 'email',
      label: 'Email Address',
      type: 'email' as const,
      required: true,
      placeholder: 'Enter your email address'
    },
    {
      name: 'phone',
      label: 'Phone Number',
      type: 'text' as const,
      placeholder: 'Enter your phone number'
    },
    {
      name: 'company',
      label: 'Company',
      type: 'text' as const,
      placeholder: 'Enter your company name'
    },
    {
      name: 'message',
      label: 'Message',
      type: 'textarea' as const,
      placeholder: 'Enter your message or comments'
    }
  ];

  const handleFormSubmit = (data: Record<string, any>) => {
    console.log('Demo form submitted:', data);
    alert(`Form submitted successfully!\n\nData: ${JSON.stringify(data, null, 2)}`);
  };

  const testVoiceCapabilities = async () => {
    const result = await VoiceAPI.testCapabilities();
    setVoiceStatus(result);
    console.log('Voice capabilities:', result);
  };

  const renderDemo = () => {
    switch (activeDemo) {
      case 'dashboard':
        return <VoiceDashboard />;
      
      case 'form':
        return (
          <div className="form-demo">
            <div className="demo-header">
              <h2>🎤 Voice-Enabled Form Demo</h2>
              <p>Try filling out this form using voice commands!</p>
              <div className="demo-instructions">
                <h3>How to use:</h3>
                <ol>
                  <li>Click "Start Voice Mode" to begin voice input</li>
                  <li>Speak clearly when prompted for each field</li>
                  <li>For email: Say "john at example dot com"</li>
                  <li>For phone: Say the numbers clearly</li>
                  <li>Use "Next Field" and "Previous Field" to navigate</li>
                </ol>
              </div>
            </div>
            <VoiceEnabledForm
              fields={demoFormFields}
              onSubmit={handleFormSubmit}
            />
          </div>
        );
      
      case 'admin':
        return (
          <div className="admin-demo">
            <div className="demo-header">
              <h2>🛠️ Voice System Administration</h2>
              <p>Monitor and manage the voice system (Admin Demo)</p>
            </div>
            <VoiceAdminPanel />
          </div>
        );
      
      case 'integration':
        return (
          <div className="integration-demo">
            <div className="demo-header">
              <h2>🔗 Voice Integration Examples</h2>
              <p>Different ways to integrate voice control into your application</p>
            </div>
            
            <div className="integration-examples">
              <div className="example-section">
                <h3>Widget Only</h3>
                <p>Just the floating voice widget</p>
                <VoiceIntegration mode="widget" userId="demo-user" />
              </div>
              
              <div className="example-section">
                <h3>Full Integration</h3>
                <p>Complete voice interface with instructions</p>
                <VoiceIntegration mode="full" userId="demo-user" />
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="voice-demo-page">
      <div className="demo-navigation">
        <div className="demo-header-main">
          <h1>🎤 Voice Control System Demo</h1>
          <p>Experience the complete voice-controlled user interface</p>
        </div>

        <div className="demo-tabs">
          <button 
            className={`demo-tab ${activeDemo === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveDemo('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={`demo-tab ${activeDemo === 'form' ? 'active' : ''}`}
            onClick={() => setActiveDemo('form')}
          >
            📝 Voice Form
          </button>
          <button 
            className={`demo-tab ${activeDemo === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveDemo('admin')}
          >
            🛠️ Admin Panel
          </button>
          <button 
            className={`demo-tab ${activeDemo === 'integration' ? 'active' : ''}`}
            onClick={() => setActiveDemo('integration')}
          >
            🔗 Integration
          </button>
        </div>

        <div className="demo-info">
          <div className="info-section">
            <h3>🎯 Voice Commands Available</h3>
            <div className="command-examples">
              <div className="command-category">
                <strong>Navigation:</strong>
                <span>"Go to dashboard", "Open products", "Show cart"</span>
              </div>
              <div className="command-category">
                <strong>Form Control:</strong>
                <span>"Fill name with John", "Enter email", "Submit form"</span>
              </div>
              <div className="command-category">
                <strong>General:</strong>
                <span>"Help", "Stop listening", "Repeat", "Cancel"</span>
              </div>
            </div>
          </div>

          <div className="info-section">
            <h3>🔧 System Status</h3>
            <div className="status-info">
              <div className="status-item">
                <strong>Browser Support:</strong>
                <span className={`status-badge ${VoiceUtils.getBrowserSupport()}`}>
                  {VoiceUtils.getBrowserSupport()}
                </span>
              </div>
              <div className="status-item">
                <strong>Voice API:</strong>
                <span className={`status-badge ${VoiceUtils.isVoiceSupported() ? 'supported' : 'not-supported'}`}>
                  {VoiceUtils.isVoiceSupported() ? 'Supported' : 'Not Supported'}
                </span>
              </div>
              <div className="status-item">
                <button onClick={testVoiceCapabilities} className="test-btn">
                  Test Capabilities
                </button>
              </div>
            </div>
            
            {voiceStatus && (
              <div className="capability-results">
                <h4>Test Results:</h4>
                <pre>{JSON.stringify(voiceStatus, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="demo-content">
        {renderDemo()}
      </div>

      <style>{`
        .voice-demo-page {
          min-height: 100vh;
          background: #f8f9fa;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .demo-navigation {
          background: white;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          margin-bottom: 20px;
        }

        .demo-header-main {
          text-align: center;
          margin-bottom: 30px;
        }

        .demo-header-main h1 {
          color: #333;
          margin-bottom: 10px;
        }

        .demo-tabs {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-bottom: 30px;
          flex-wrap: wrap;
        }

        .demo-tab {
          padding: 12px 24px;
          border: 2px solid #e9ecef;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .demo-tab:hover {
          border-color: #007bff;
          background: #f8f9fa;
        }

        .demo-tab.active {
          border-color: #007bff;
          background: #007bff;
          color: white;
        }

        .demo-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-top: 20px;
        }

        .info-section {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          border-left: 4px solid #007bff;
        }

        .info-section h3 {
          margin-bottom: 15px;
          color: #495057;
        }

        .command-examples {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .command-category {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .command-category strong {
          color: #007bff;
        }

        .command-category span {
          font-family: monospace;
          font-size: 14px;
          color: #6c757d;
          background: white;
          padding: 5px 10px;
          border-radius: 4px;
        }

        .status-info {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .status-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
        }

        .status-badge.full {
          background: #d4edda;
          color: #155724;
        }

        .status-badge.partial {
          background: #fff3cd;
          color: #856404;
        }

        .status-badge.none {
          background: #f8d7da;
          color: #721c24;
        }

        .status-badge.supported {
          background: #d4edda;
          color: #155724;
        }

        .status-badge.not-supported {
          background: #f8d7da;
          color: #721c24;
        }

        .test-btn {
          background: #007bff;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }

        .test-btn:hover {
          background: #0056b3;
        }

        .capability-results {
          margin-top: 15px;
          background: white;
          padding: 15px;
          border-radius: 4px;
          border: 1px solid #e9ecef;
        }

        .capability-results pre {
          font-size: 12px;
          color: #495057;
          margin: 0;
          white-space: pre-wrap;
        }

        .demo-content {
          padding: 0 20px 40px;
        }

        .form-demo, .admin-demo, .integration-demo {
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          overflow: hidden;
        }

        .demo-header {
          background: #007bff;
          color: white;
          padding: 30px;
          text-align: center;
        }

        .demo-header h2 {
          margin-bottom: 10px;
        }

        .demo-instructions {
          background: rgba(255,255,255,0.1);
          padding: 20px;
          border-radius: 8px;
          margin-top: 20px;
          text-align: left;
        }

        .demo-instructions h3 {
          margin-bottom: 10px;
        }

        .demo-instructions ol {
          margin: 0;
          padding-left: 20px;
        }

        .demo-instructions li {
          margin-bottom: 5px;
        }

        .integration-examples {
          padding: 30px;
        }

        .example-section {
          margin-bottom: 40px;
          padding: 20px;
          border: 1px solid #e9ecef;
          border-radius: 8px;
        }

        .example-section h3 {
          color: #007bff;
          margin-bottom: 10px;
        }

        .example-section p {
          color: #6c757d;
          margin-bottom: 20px;
        }

        @media (max-width: 768px) {
          .demo-info {
            grid-template-columns: 1fr;
          }
          
          .demo-tabs {
            flex-direction: column;
            align-items: center;
          }
          
          .demo-tab {
            width: 200px;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default VoiceDemo;
