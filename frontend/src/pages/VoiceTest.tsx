import React, { useState, useEffect } from 'react';

export const VoiceTest: React.FC = () => {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [permissionStatus, setPermissionStatus] = useState('unknown');
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  useEffect(() => {
    checkVoiceSupport();
    checkPermissions();
  }, []);

  const checkVoiceSupport = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      const recognitionInstance = new SpeechRecognition();
      setRecognition(recognitionInstance);
    } else {
      setIsSupported(false);
      setError('Speech Recognition API not supported in this browser');
    }
  };

  const checkPermissions = async () => {
    try {
      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      setPermissionStatus(result.state);
      
      result.addEventListener('change', () => {
        setPermissionStatus(result.state);
      });
    } catch (err) {
      console.log('Permission API not supported');
    }
  };

  const startListening = () => {
    if (!recognition) {
      setError('Speech recognition not available');
      return;
    }

    setError('');
    setTranscript('');

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      console.log('Voice recognition started');
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      setTranscript(finalTranscript || interimTranscript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event);
      setError(`Speech recognition error: ${event.error} - ${event.message || 'No additional details'}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      console.log('Voice recognition ended');
    };

    try {
      recognition.start();
    } catch (err) {
      setError(`Failed to start recognition: ${err}`);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
    }
    setIsListening(false);
  };

  const testMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setError('');
      alert('Microphone access granted! You can close this tab.');
      stream.getTracks().forEach(track => track.stop());
    } catch (err: any) {
      setError(`Microphone test failed: ${err.message}`);
    }
  };

  const getSystemInfo = () => {
    return {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      protocol: location.protocol,
      hostname: location.hostname,
      isSecure: location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    };
  };

  const systemInfo = getSystemInfo();

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1>🎤 Voice Recognition Test Page</h1>
      <p>This page helps diagnose voice recognition issues.</p>

      {/* System Information */}
      <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>System Information</h3>
        <div style={{ display: 'grid', gap: '8px' }}>
          <div><strong>Browser:</strong> {systemInfo.userAgent}</div>
          <div><strong>Language:</strong> {systemInfo.language}</div>
          <div><strong>Platform:</strong> {systemInfo.platform}</div>
          <div><strong>Protocol:</strong> <span style={{ color: systemInfo.isSecure ? 'green' : 'red' }}>{systemInfo.protocol}</span></div>
          <div><strong>Hostname:</strong> {systemInfo.hostname}</div>
          <div><strong>Secure Context:</strong> <span style={{ color: systemInfo.isSecure ? 'green' : 'red' }}>{systemInfo.isSecure ? 'Yes' : 'No'}</span></div>
        </div>
      </div>

      {/* Voice Support Status */}
      <div style={{ background: isSupported ? '#d4edda' : '#f8d7da', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Voice Recognition Support</h3>
        <div><strong>Supported:</strong> <span style={{ color: isSupported ? 'green' : 'red' }}>{isSupported ? 'Yes' : 'No'}</span></div>
        <div><strong>API Available:</strong> {window.SpeechRecognition ? 'SpeechRecognition' : window.webkitSpeechRecognition ? 'webkitSpeechRecognition' : 'None'}</div>
        <div><strong>Microphone Permission:</strong> <span style={{ 
          color: permissionStatus === 'granted' ? 'green' : permissionStatus === 'denied' ? 'red' : 'orange' 
        }}>{permissionStatus}</span></div>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ background: '#f8d7da', color: '#721c24', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #f5c6cb' }}>
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      )}

      {/* Controls */}
      <div style={{ marginBottom: '20px' }}>
        <h3>Test Controls</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            onClick={testMicrophone}
            style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
          >
            Test Microphone Access
          </button>
          
          <button 
            onClick={startListening}
            disabled={!isSupported || isListening}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: isListening ? '#6c757d' : '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: '5px', 
              cursor: isSupported && !isListening ? 'pointer' : 'not-allowed' 
            }}
          >
            {isListening ? 'Listening...' : 'Start Voice Recognition'}
          </button>
          
          <button 
            onClick={stopListening}
            disabled={!isListening}
            style={{ 
              padding: '10px 20px', 
              backgroundColor: '#dc3545', 
              color: 'white', 
              border: 'none', 
              borderRadius: '5px', 
              cursor: isListening ? 'pointer' : 'not-allowed' 
            }}
          >
            Stop Listening
          </button>
        </div>
      </div>

      {/* Transcript Display */}
      <div style={{ background: '#e9ecef', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Speech Transcript</h3>
        <div style={{ 
          minHeight: '60px', 
          background: 'white', 
          padding: '10px', 
          borderRadius: '4px', 
          border: '1px solid #ced4da',
          fontFamily: 'monospace'
        }}>
          {transcript || 'No speech detected yet...'}
        </div>
      </div>

      {/* Instructions */}
      <div style={{ background: '#d1ecf1', padding: '15px', borderRadius: '8px' }}>
        <h3>Instructions</h3>
        <ol>
          <li><strong>Check System Information:</strong> Ensure you're using a supported browser and secure connection</li>
          <li><strong>Test Microphone:</strong> Click "Test Microphone Access" to verify microphone permissions</li>
          <li><strong>Start Voice Recognition:</strong> Click "Start Voice Recognition" and speak clearly</li>
          <li><strong>Check Results:</strong> Your speech should appear in the transcript area</li>
        </ol>
        
        <h4>Common Issues:</h4>
        <ul>
          <li><strong>Network Error:</strong> Ensure you're using HTTPS or localhost</li>
          <li><strong>Permission Denied:</strong> Allow microphone access in your browser</li>
          <li><strong>Not Supported:</strong> Try Chrome, Edge, or Safari</li>
          <li><strong>No Speech:</strong> Speak louder and more clearly</li>
        </ul>
      </div>
    </div>
  );
};

export default VoiceTest;
