import React, { useState, useEffect } from 'react';
import { voiceRecognitionService } from '../../services/voiceRecognition.service';
import { voiceCommandProcessor } from '../../services/voiceCommandProcessor.service';
import {
  VoiceRecognitionResult,
  VoiceError,
  VoiceCommand,
  VoiceCommandResponse,
  VoiceSecurityContext,
} from '../../types/voice.types';

interface TestResult {
  id: string;
  command: string;
  success: boolean;
  error?: string;
  response?: VoiceCommandResponse;
  timestamp: Date;
}

export const VoiceTestInterface: React.FC = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [lastError, setLastError] = useState<string>('');
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isInErrorRecovery, setIsInErrorRecovery] = useState(false);

  // Static test commands to verify functionality
  const staticTestCommands = [
    'help',
    'go home',
    'show products',
    'view cart',
    'go to dashboard',
    'search for laptops',
    'login',
    'cancel',
  ];

  useEffect(() => {
    initializeVoiceService();
    
    return () => {
      voiceRecognitionService.destroy();
    };
  }, []);

  const initializeVoiceService = async () => {
    try {
      const securityContext: VoiceSecurityContext = {
        deviceFingerprint: 'test-device-' + Date.now(),
        sessionId: 'test-session-' + Date.now(),
        riskScore: 0,
        isVoiceEnabled: true,
      };

      // Set up event handlers
      voiceRecognitionService.setEventHandlers({
        onResult: handleVoiceResult,
        onError: handleVoiceError,
        onStart: () => setIsListening(true),
        onEnd: () => setIsListening(false),
        onCommand: handleVoiceCommand,
        onCommandResponse: handleCommandResponse,
      });

      // Enable command processing
      voiceRecognitionService.setCommandProcessing({
        enabled: true,
        autoExecute: false,
      });

      const success = await voiceRecognitionService.initialize(
        {
          isEnabled: true,
          language: 'en-US',
          continuous: false,
          interimResults: true,
          confidenceThreshold: 0.6, // Lower threshold for testing
          voiceFeedback: true,
          hotwordActivation: false,
          hotwords: [],
        },
        securityContext
      );

      setIsInitialized(success);
      if (!success) {
        const error = voiceRecognitionService.getLastError();
        setLastError(error?.message || 'Unknown initialization error');
      }
    } catch (error) {
      console.error('Failed to initialize voice service:', error);
      setLastError(error instanceof Error ? error.message : 'Unknown error');
    }
  };

  const handleVoiceResult = (result: VoiceRecognitionResult) => {
    setTranscript(result.transcript);
    setConfidence(result.confidence);
  };

  const handleVoiceError = (error: VoiceError) => {
    setLastError(error.message);
    setIsListening(false);
  };

  const handleVoiceCommand = (command: VoiceCommand) => {
    console.log('Voice command received:', command);
  };

  const handleCommandResponse = (response: VoiceCommandResponse) => {
    const testResult: TestResult = {
      id: Date.now().toString(),
      command: transcript,
      success: response.success,
      error: response.success ? undefined : response.message,
      response,
      timestamp: new Date(),
    };

    setTestResults(prev => [testResult, ...prev].slice(0, 10)); // Keep last 10 results
  };

  const startListening = () => {
    if (!isInitialized) {
      setLastError('Voice service not initialized');
      return;
    }

    const success = voiceRecognitionService.startListening();
    if (!success) {
      const error = voiceRecognitionService.getLastError();
      setLastError(error?.message || 'Failed to start listening');
    }
  };

  const stopListening = () => {
    voiceRecognitionService.stopListening();
  };

  const testStaticCommand = async (command: string) => {
    try {
      const securityContext = voiceRecognitionService.getSecurityContext();
      const response = await voiceCommandProcessor.processCommand(
        command,
        1.0, // Max confidence for testing
        securityContext
      );

      const testResult: TestResult = {
        id: Date.now().toString(),
        command,
        success: response.success,
        error: response.success ? undefined : response.message,
        response,
        timestamp: new Date(),
      };

      setTestResults(prev => [testResult, ...prev].slice(0, 10));
    } catch (error) {
      const testResult: TestResult = {
        id: Date.now().toString(),
        command,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date(),
      };

      setTestResults(prev => [testResult, ...prev].slice(0, 10));
    }
  };

  const retryInitialization = async () => {
    setIsInErrorRecovery(true);
    try {
      const success = await voiceRecognitionService.retryInitialization();
      setIsInitialized(success);
      if (success) {
        setLastError('');
      }
    } catch (error) {
      setLastError(error instanceof Error ? error.message : 'Retry failed');
    } finally {
      setIsInErrorRecovery(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
    setLastError('');
    setTranscript('');
    setConfidence(0);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Voice Recognition Test Interface</h2>
      
      {/* Status Section */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
        <h3>Status</h3>
        <p><strong>Initialized:</strong> {isInitialized ? '✅ Yes' : '❌ No'}</p>
        <p><strong>Listening:</strong> {isListening ? '🎤 Yes' : '🔇 No'}</p>
        <p><strong>In Error Recovery:</strong> {isInErrorRecovery ? '🔄 Yes' : '✅ No'}</p>
        {lastError && (
          <p style={{ color: 'red' }}><strong>Last Error:</strong> {lastError}</p>
        )}
        {transcript && (
          <p><strong>Last Transcript:</strong> "{transcript}" (confidence: {(confidence * 100).toFixed(1)}%)</p>
        )}
      </div>

      {/* Controls Section */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
        <h3>Controls</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {!isInitialized && (
            <button onClick={retryInitialization} disabled={isInErrorRecovery}>
              {isInErrorRecovery ? 'Retrying...' : 'Retry Initialization'}
            </button>
          )}
          {isInitialized && (
            <>
              <button onClick={startListening} disabled={isListening}>
                Start Listening
              </button>
              <button onClick={stopListening} disabled={!isListening}>
                Stop Listening
              </button>
            </>
          )}
          <button onClick={clearResults}>Clear Results</button>
        </div>
      </div>

      {/* Static Command Tests */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
        <h3>Test Static Commands</h3>
        <p>Click these buttons to test static command recognition:</p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {staticTestCommands.map(command => (
            <button
              key={command}
              onClick={() => testStaticCommand(command)}
              style={{ padding: '5px 10px', fontSize: '12px' }}
            >
              "{command}"
            </button>
          ))}
        </div>
      </div>

      {/* Test Results */}
      <div style={{ padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
        <h3>Test Results</h3>
        {testResults.length === 0 ? (
          <p>No test results yet. Try speaking a command or testing static commands.</p>
        ) : (
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {testResults.map(result => (
              <div
                key={result.id}
                style={{
                  padding: '10px',
                  margin: '5px 0',
                  border: `1px solid ${result.success ? 'green' : 'red'}`,
                  borderRadius: '3px',
                  backgroundColor: result.success ? '#f0f8f0' : '#f8f0f0',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>"{result.command}"</strong>
                  <span style={{ fontSize: '12px', color: '#666' }}>
                    {result.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <div style={{ fontSize: '14px', marginTop: '5px' }}>
                  Status: {result.success ? '✅ Success' : '❌ Failed'}
                  {result.error && <div style={{ color: 'red' }}>Error: {result.error}</div>}
                  {result.response?.action && (
                    <div style={{ color: 'blue' }}>
                      Action: {result.response.action.action}
                      {result.response.action.target && ` → ${result.response.action.target}`}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceTestInterface;
