import React, { useState, useEffect, useRef } from 'react';
import { useVoice, useVoiceFeedback } from '../../contexts/VoiceContext';
import { VoiceWidgetProps } from '../../types/voice.types';
import VoiceTroubleshooting from '../voice/VoiceTroubleshooting';
import './VoiceWidget.css';

const VoiceWidget: React.FC<VoiceWidgetProps> = ({
  position = 'bottom-right',
  size = 'medium',
  theme = 'auto',
  showTranscript = true,
  showFeedback = true,
  minimizable = true,
  draggable = false,
}) => {
  const { state, toggleListening, clearError, clearFeedback } = useVoice();
  const { feedback, speakFeedback } = useVoiceFeedback();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [showTroubleshooting, setShowTroubleshooting] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  // Auto-clear error after 5 seconds and show troubleshooting for critical errors
  useEffect(() => {
    if (state.error) {
      // Show troubleshooting for network and permission errors
      if (
        state.error.includes('network') ||
        state.error.includes('not-allowed') ||
        state.error.includes('denied') ||
        state.error.includes('service-not-allowed') ||
        state.error.includes('HTTPS') ||
        state.error.includes('microphone')
      ) {
        setShowTroubleshooting(true);
      }

      const timer = setTimeout(() => {
        clearError();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [state.error, clearError]);

  // Auto-clear feedback after 3 seconds if no duration specified
  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => {
        clearFeedback();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [feedback, clearFeedback]);

  // Handle drag functionality
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!draggable) return;

    setIsDragging(true);
    const rect = widgetRef.current?.getBoundingClientRect();
    if (rect) {
      setDragPosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !draggable) return;

    const newX = e.clientX - dragPosition.x;
    const newY = e.clientY - dragPosition.y;

    if (widgetRef.current) {
      widgetRef.current.style.left = `${newX}px`;
      widgetRef.current.style.top = `${newY}px`;
      widgetRef.current.style.right = 'auto';
      widgetRef.current.style.bottom = 'auto';
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragPosition]);

  // Get widget classes
  const getWidgetClasses = () => {
    const classes = [
      'voice-widget',
      `voice-widget--${position}`,
      `voice-widget--${size}`,
      `voice-widget--${theme}`,
    ];

    if (isMinimized) classes.push('voice-widget--minimized');
    if (state.isListening) classes.push('voice-widget--listening');
    if (state.isProcessing) classes.push('voice-widget--processing');
    if (state.error) classes.push('voice-widget--error');
    if (draggable) classes.push('voice-widget--draggable');
    if (!state.isEnabled) classes.push('voice-widget--disabled');

    return classes.join(' ');
  };

  // Get microphone icon based on state
  const getMicrophoneIcon = () => {
    if (!state.isEnabled) return '🚫';
    if (state.isListening) return '🎤';
    if (state.isProcessing) return '⏳';
    return '🎙️';
  };

  // Get status text
  const getStatusText = () => {
    if (!state.isEnabled) return 'Voice disabled';
    if (state.error) return 'Error occurred';
    if (state.isProcessing) return 'Processing...';
    if (state.isListening) return 'Listening...';
    return 'Click to speak';
  };

  // Handle voice toggle
  const handleVoiceToggle = () => {
    if (!state.isEnabled) {
      speakFeedback(
        'Voice recognition is not available. Please check your browser settings and ensure you are using HTTPS or localhost.'
      );
      return;
    }

    // Check for HTTPS requirement
    if (
      location.protocol !== 'https:' &&
      location.hostname !== 'localhost' &&
      location.hostname !== '127.0.0.1'
    ) {
      speakFeedback(
        'Voice recognition requires HTTPS or localhost. Please use a secure connection.'
      );
      return;
    }

    toggleListening();
  };

  // Handle minimize toggle
  const handleMinimizeToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMinimized(!isMinimized);
  };

  // Render transcript
  const renderTranscript = () => {
    if (!showTranscript || isMinimized || !state.transcript) return null;

    return (
      <div className="voice-widget__transcript">
        <div className="voice-widget__transcript-label">You said:</div>
        <div className="voice-widget__transcript-text">
          "{state.transcript}"
        </div>
      </div>
    );
  };

  // Render feedback
  const renderFeedback = () => {
    if (!showFeedback || isMinimized) return null;

    if (state.error) {
      return (
        <div className="voice-widget__feedback voice-widget__feedback--error">
          <span className="voice-widget__feedback-icon">⚠️</span>
          <span className="voice-widget__feedback-text">{state.error}</span>
          <button
            className="voice-widget__feedback-close"
            onClick={clearError}
            aria-label="Clear error"
          >
            ×
          </button>
        </div>
      );
    }

    if (feedback) {
      return (
        <div className="voice-widget__feedback voice-widget__feedback--info">
          <span className="voice-widget__feedback-icon">💬</span>
          <span className="voice-widget__feedback-text">{feedback}</span>
          <button
            className="voice-widget__feedback-close"
            onClick={clearFeedback}
            aria-label="Clear feedback"
          >
            ×
          </button>
        </div>
      );
    }

    return null;
  };

  // Render controls
  const renderControls = () => {
    if (isMinimized) return null;

    return (
      <div className="voice-widget__controls">
        <button
          className="voice-widget__control-btn voice-widget__control-btn--secondary"
          onClick={() => speakFeedback('Voice widget is ready for commands')}
          title="Test voice feedback"
          disabled={!state.isEnabled}
        >
          🔊
        </button>

        {state.lastCommand && (
          <button
            className="voice-widget__control-btn voice-widget__control-btn--secondary"
            onClick={() =>
              speakFeedback(`Last command: ${state.lastCommand?.command}`)
            }
            title="Repeat last command"
            disabled={!state.isEnabled}
          >
            🔄
          </button>
        )}
      </div>
    );
  };

  if (!state.isEnabled && isMinimized) {
    return null; // Hide completely when disabled and minimized
  }

  return (
    <div
      ref={widgetRef}
      className={getWidgetClasses()}
      onMouseDown={handleMouseDown}
      role="button"
      tabIndex={0}
      aria-label={`Voice widget: ${getStatusText()}`}
    >
      {/* Header */}
      <div className="voice-widget__header">
        <div className="voice-widget__title">
          <span className="voice-widget__icon">{getMicrophoneIcon()}</span>
          {!isMinimized && (
            <span className="voice-widget__title-text">Voice Assistant</span>
          )}
        </div>

        {minimizable && (
          <button
            className="voice-widget__minimize-btn"
            onClick={handleMinimizeToggle}
            aria-label={isMinimized ? 'Expand widget' : 'Minimize widget'}
          >
            {isMinimized ? '⬆️' : '⬇️'}
          </button>
        )}
      </div>

      {/* Main Content */}
      {!isMinimized && (
        <div className="voice-widget__content">
          {/* Status */}
          <div className="voice-widget__status">
            <div className="voice-widget__status-text">{getStatusText()}</div>
            {state.isListening && (
              <div className="voice-widget__listening-indicator">
                <div className="voice-widget__pulse"></div>
              </div>
            )}
          </div>

          {/* Main Action Button */}
          <button
            className="voice-widget__main-btn"
            onClick={handleVoiceToggle}
            disabled={!state.isEnabled}
            aria-label={
              state.isListening ? 'Stop listening' : 'Start listening'
            }
          >
            <span className="voice-widget__main-btn-icon">
              {getMicrophoneIcon()}
            </span>
            <span className="voice-widget__main-btn-text">
              {state.isListening ? 'Stop' : 'Speak'}
            </span>
          </button>

          {/* Transcript */}
          {renderTranscript()}

          {/* Feedback */}
          {renderFeedback()}

          {/* Controls */}
          {renderControls()}
        </div>
      )}

      {/* Minimized Click Area */}
      {isMinimized && (
        <div
          className="voice-widget__minimized-area"
          onClick={handleVoiceToggle}
          title={getStatusText()}
        >
          <span className="voice-widget__minimized-status">
            {state.isListening ? '🔴' : '⚪'}
          </span>
        </div>
      )}

      {/* Troubleshooting Modal */}
      {showTroubleshooting && (
        <VoiceTroubleshooting
          error={state.error}
          onRetry={() => {
            setShowTroubleshooting(false);
            clearError();
            handleVoiceToggle();
          }}
          onDismiss={() => {
            setShowTroubleshooting(false);
            clearError();
          }}
        />
      )}
    </div>
  );
};

export default VoiceWidget;
