import React, { useEffect, useState } from 'react';
import { useVoice } from '../../contexts/VoiceContext';

interface VoiceAccessibilityProps {
  enableScreenReader?: boolean;
  enableKeyboardShortcuts?: boolean;
  enableHighContrast?: boolean;
  announcePageChanges?: boolean;
}

const VoiceAccessibility: React.FC<VoiceAccessibilityProps> = ({
  enableScreenReader = true,
  enableKeyboardShortcuts = true,
  enableHighContrast = false,
  announcePageChanges = true,
}) => {
  const { state, startListening, stopListening, speakFeedback } = useVoice();
  const [isHighContrast, setIsHighContrast] = useState(enableHighContrast);

  // Keyboard shortcuts for voice control
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl + Shift + V: Toggle voice listening
      if (event.ctrlKey && event.shiftKey && event.key === 'V') {
        event.preventDefault();
        if (state.isListening) {
          stopListening();
          speakFeedback('Voice listening stopped');
        } else {
          startListening();
          speakFeedback('Voice listening started');
        }
      }

      // Ctrl + Shift + H: Voice help
      if (event.ctrlKey && event.shiftKey && event.key === 'H') {
        event.preventDefault();
        announceVoiceHelp();
      }

      // Ctrl + Shift + C: Toggle high contrast
      if (event.ctrlKey && event.shiftKey && event.key === 'C') {
        event.preventDefault();
        toggleHighContrast();
      }

      // Escape: Stop voice listening
      if (event.key === 'Escape' && state.isListening) {
        event.preventDefault();
        stopListening();
        speakFeedback('Voice listening cancelled');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    enableKeyboardShortcuts,
    state.isListening,
    startListening,
    stopListening,
    speakFeedback,
  ]);

  // Announce page changes for screen readers
  useEffect(() => {
    if (!announcePageChanges) return;

    const announcePageChange = () => {
      const pageTitle = document.title;
      const mainHeading = document.querySelector('h1')?.textContent;
      const announcement = mainHeading
        ? `Page changed to ${pageTitle}. Main heading: ${mainHeading}`
        : `Page changed to ${pageTitle}`;

      // Announce to screen readers
      announceToScreenReader(announcement);

      // Also use voice feedback if enabled
      if (state.config.voiceFeedback) {
        setTimeout(() => speakFeedback(announcement), 500);
      }
    };

    // Listen for navigation changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (
          mutation.type === 'childList' &&
          mutation.target === document.head
        ) {
          const titleChange = Array.from(mutation.addedNodes).some(
            (node) => node.nodeName === 'TITLE'
          );
          if (titleChange) {
            announcePageChange();
          }
        }
      });
    });

    observer.observe(document.head, { childList: true });
    return () => observer.disconnect();
  }, [announcePageChanges, state.config.voiceFeedback, speakFeedback]);

  // High contrast mode
  useEffect(() => {
    if (isHighContrast) {
      document.body.classList.add('voice-high-contrast');
    } else {
      document.body.classList.remove('voice-high-contrast');
    }
  }, [isHighContrast]);

  // Screen reader announcements
  const announceToScreenReader = (message: string) => {
    if (!enableScreenReader) return;

    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;

    document.body.appendChild(announcement);

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  };

  // Voice help announcement
  const announceVoiceHelp = () => {
    const helpMessage = `
      Voice accessibility features:
      Press Control Shift V to toggle voice listening.
      Press Control Shift H for voice help.
      Press Control Shift C to toggle high contrast mode.
      Press Escape to stop voice listening.
      Say "help" for available voice commands.
      Voice feedback is ${state.config.voiceFeedback ? 'enabled' : 'disabled'}.
      Current voice status: ${state.isListening ? 'listening' : 'not listening'}.
    `;

    announceToScreenReader(helpMessage);
    speakFeedback(helpMessage);
  };

  // Toggle high contrast
  const toggleHighContrast = () => {
    const newState = !isHighContrast;
    setIsHighContrast(newState);
    const message = `High contrast mode ${newState ? 'enabled' : 'disabled'}`;
    announceToScreenReader(message);
    speakFeedback(message);
  };

  // Voice status announcements
  useEffect(() => {
    if (state.isListening) {
      announceToScreenReader('Voice listening started. Speak your command.');
    } else {
      announceToScreenReader('Voice listening stopped.');
    }
  }, [state.isListening]);

  // Error announcements
  useEffect(() => {
    if (state.error) {
      announceToScreenReader(`Voice error: ${state.error}`);
    }
  }, [state.error]);

  // Success feedback announcements
  useEffect(() => {
    if (state.feedback) {
      announceToScreenReader(state.feedback);
    }
  }, [state.feedback]);

  return (
    <>
      {/* Screen reader only content */}
      <div className="sr-only">
        <h2>Voice Control Accessibility</h2>
        <p>
          This page supports voice commands. Press Ctrl+Shift+V to start voice
          listening, or press Ctrl+Shift+H for help with voice commands.
        </p>
        {state.isListening && (
          <p aria-live="polite">
            Voice listening is active. Speak your command or press Escape to
            stop.
          </p>
        )}
        {state.error && (
          <p aria-live="assertive" role="alert">
            Voice error: {state.error}
          </p>
        )}
        {state.feedback && <p aria-live="polite">{state.feedback}</p>}
      </div>

      {/* High contrast styles */}
      <style>{`
        .voice-high-contrast {
          filter: contrast(150%) brightness(120%);
        }

        .voice-high-contrast .voice-widget {
          border: 3px solid #000 !important;
          background: #fff !important;
          color: #000 !important;
        }

        .voice-high-contrast .voice-widget--dark {
          background: #000 !important;
          color: #fff !important;
          border-color: #fff !important;
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </>
  );
};

// Hook for voice accessibility features
export const useVoiceAccessibility = () => {
  const { speakFeedback } = useVoice();

  const announceElement = (element: HTMLElement) => {
    const text =
      element.textContent || element.getAttribute('aria-label') || 'Element';
    const role = element.getAttribute('role') || element.tagName.toLowerCase();
    speakFeedback(`${role}: ${text}`);
  };

  const announceFormField = (field: HTMLInputElement | HTMLTextAreaElement) => {
    const label =
      field.labels?.[0]?.textContent ||
      field.getAttribute('aria-label') ||
      field.getAttribute('placeholder') ||
      'Form field';
    const value = field.value || 'empty';
    const type = field.type || 'text';
    speakFeedback(`${label}, ${type} field, current value: ${value}`);
  };

  const announceValidationError = (field: HTMLElement, error: string) => {
    const label = field.getAttribute('aria-label') || 'Field';
    speakFeedback(`Validation error for ${label}: ${error}`);
  };

  const announceSuccess = (action: string) => {
    speakFeedback(`Success: ${action} completed`);
  };

  const announceNavigation = (destination: string) => {
    speakFeedback(`Navigating to ${destination}`);
  };

  return {
    announceElement,
    announceFormField,
    announceValidationError,
    announceSuccess,
    announceNavigation,
  };
};

// Voice accessibility context
export const VoiceAccessibilityContext = React.createContext<{
  isHighContrast: boolean;
  toggleHighContrast: () => void;
  announceToScreenReader: (message: string) => void;
} | null>(null);

export default VoiceAccessibility;
