// Voice Components Export Index
// This file provides easy access to all voice-related components

// Main Voice Components
export { default as VoiceDashboard } from './VoiceDashboard';
export { VoiceEnabledForm } from './VoiceEnabledForm';
export { default as VoiceAdminPanel } from './VoiceAdminPanel';

// Quick Start Components
export {
  default as VoiceQuickStart,
  VoiceStatusIndicator,
  VoiceCommandHelp,
} from './VoiceQuickStart';

// Troubleshooting Component
export { default as VoiceTroubleshooting } from './VoiceTroubleshooting';

// Voice Integration Components
export {
  default as VoiceIntegration,
  VoiceWidgetOnly,
  VoiceFormIntegration,
  VoiceDashboardIntegration,
  VoiceFullIntegration,
} from './VoiceIntegration';

// Existing Voice Components (if they exist)
// export { default as VoiceInterface } from './VoiceInterface';
// export { default as FreeVoiceInterface } from './FreeVoiceInterface';

// Voice Widget and Accessibility (from parent directories)
export { default as VoiceWidget } from '../VoiceWidget/VoiceWidget';
export { default as VoiceAccessibility } from '../VoiceAccessibility/VoiceAccessibility';

// Voice Context and Hooks
export {
  VoiceProvider,
  useVoice,
  useVoiceCommands,
  useVoiceFeedback,
} from '../../contexts/VoiceContext';
export {
  default as useVoiceNavigation,
  useVoiceBreadcrumbs,
  useVoicePageActions,
} from '../../hooks/useVoiceNavigation';

// Voice Services
export { voiceRecognitionService } from '../../services/voiceRecognition.service';
export {
  voiceCommandProcessor,
  VoiceCommandUtils,
} from '../../services/voiceCommandProcessor.service';

// Voice Types
export * from '../../types/voice.types';

// Quick Setup Functions
export const setupVoiceForApp = (config?: any) => {
  return {
    VoiceProvider,
    VoiceWidget,
    VoiceAccessibility,
    config: {
      isEnabled: true,
      language: 'en-US',
      continuous: true,
      interimResults: true,
      confidenceThreshold: 0.7,
      voiceFeedback: true,
      hotwordActivation: true,
      hotwords: ['hey app', 'voice command'],
      ...config,
    },
  };
};

export const createVoiceSecurityContext = (
  userId?: string,
  deviceFingerprint?: string
) => {
  return {
    deviceFingerprint: deviceFingerprint || 'device_' + Date.now(),
    userId,
    sessionId: sessionStorage.getItem('sessionId') || 'session_' + Date.now(),
    riskScore: 15, // Default low risk
    isVoiceEnabled: true,
  };
};

// Voice Component Usage Examples
export const VoiceUsageExamples = {
  // Basic Widget Integration
  basicWidget: `
import { VoiceWidgetOnly } from './components/voice';

function App() {
  return (
    <div>
      <YourAppContent />
      <VoiceWidgetOnly userId="user123" />
    </div>
  );
}`,

  // Form Integration
  formIntegration: `
import { VoiceFormIntegration } from './components/voice';

const formFields = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true }
];

function ContactForm() {
  const handleSubmit = (data) => {
    console.log('Form data:', data);
  };

  return (
    <VoiceFormIntegration 
      fields={formFields}
      onSubmit={handleSubmit}
      userId="user123"
    />
  );
}`,

  // Full Dashboard
  fullDashboard: `
import { VoiceDashboardIntegration } from './components/voice';

function VoicePage() {
  return <VoiceDashboardIntegration userId="user123" />;
}`,

  // Complete Integration
  completeIntegration: `
import { VoiceProvider, VoiceWidget, VoiceAccessibility } from './components/voice';

function App() {
  const securityContext = {
    deviceFingerprint: 'device123',
    userId: 'user123',
    sessionId: 'session123',
    riskScore: 15,
    isVoiceEnabled: true
  };

  const voiceConfig = {
    isEnabled: true,
    language: 'en-US',
    continuous: true,
    interimResults: true,
    confidenceThreshold: 0.7,
    voiceFeedback: true
  };

  return (
    <VoiceProvider 
      config={voiceConfig}
      securityContext={securityContext}
    >
      <YourAppRoutes />
      <VoiceWidget position="bottom-right" />
      <VoiceAccessibility />
    </VoiceProvider>
  );
}`,

  // Admin Panel
  adminPanel: `
import { VoiceAdminPanel } from './components/voice';

function AdminDashboard() {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <VoiceAdminPanel />
    </div>
  );
}`,
};

// Voice API Helpers
export const VoiceAPI = {
  // Test voice capabilities
  testCapabilities: async () => {
    try {
      const response = await fetch('/api/v1/voice/v2/capabilities');
      return await response.json();
    } catch (error) {
      console.error('Failed to test voice capabilities:', error);
      return null;
    }
  },

  // Get voice analytics
  getAnalytics: async (timeframe = '7d') => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/v1/voice/v2/analytics?timeframe=${timeframe}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return await response.json();
    } catch (error) {
      console.error('Failed to get voice analytics:', error);
      return null;
    }
  },

  // Update voice settings
  updateSettings: async (settings: any) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/voice/v2/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ voiceSettings: settings }),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to update voice settings:', error);
      return null;
    }
  },

  // Get voice system status
  getStatus: async () => {
    try {
      const response = await fetch('/api/v1/voice/v2/status');
      return await response.json();
    } catch (error) {
      console.error('Failed to get voice status:', error);
      return null;
    }
  },

  // Process voice command
  processCommand: async (command: string, confidence: number, intent: any) => {
    try {
      const response = await fetch('/api/v1/voice/v2/command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command, confidence, intent }),
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to process voice command:', error);
      return null;
    }
  },
};

// Voice Constants
export const VoiceConstants = {
  SUPPORTED_LANGUAGES: ['en-US', 'en-GB', 'es-ES', 'fr-FR', 'de-DE'],
  DEFAULT_CONFIDENCE_THRESHOLD: 0.7,
  MAX_COMMAND_LENGTH: 500,
  VOICE_WIDGET_POSITIONS: [
    'bottom-right',
    'bottom-left',
    'top-right',
    'top-left',
  ],
  VOICE_WIDGET_SIZES: ['small', 'medium', 'large'],
  VOICE_THEMES: ['light', 'dark', 'auto'],
};

// Voice Utilities
export const VoiceUtils = {
  // Check if voice is supported
  isVoiceSupported: () => {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
  },

  // Get browser voice support level
  getBrowserSupport: () => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('chrome') || userAgent.includes('edge'))
      return 'full';
    if (userAgent.includes('safari') || userAgent.includes('firefox'))
      return 'partial';
    return 'none';
  },

  // Generate device fingerprint
  generateDeviceFingerprint: () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx!.textBaseline = 'top';
    ctx!.font = '14px Arial';
    ctx!.fillText('Device fingerprint', 2, 2);

    return btoa(
      JSON.stringify({
        userAgent: navigator.userAgent,
        language: navigator.language,
        platform: navigator.platform,
        screen: `${screen.width}x${screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        canvas: canvas.toDataURL(),
      })
    ).slice(0, 32);
  },

  // Format voice command for display
  formatCommand: (command: string) => {
    return `"${command.charAt(0).toUpperCase() + command.slice(1)}"`;
  },

  // Calculate confidence color
  getConfidenceColor: (confidence: number) => {
    if (confidence >= 0.8) return '#28a745'; // Green
    if (confidence >= 0.6) return '#ffc107'; // Yellow
    return '#dc3545'; // Red
  },
};

// Default export with imported components
import VoiceDashboard from './VoiceDashboard';
import { VoiceEnabledForm } from './VoiceEnabledForm';
import VoiceAdminPanel from './VoiceAdminPanel';
import VoiceIntegration from './VoiceIntegration';
import VoiceWidget from '../VoiceWidget/VoiceWidget';
import VoiceAccessibility from '../VoiceAccessibility/VoiceAccessibility';
import { VoiceProvider, useVoice } from '../../contexts/VoiceContext';
import useVoiceNavigation from '../../hooks/useVoiceNavigation';
import { voiceRecognitionService } from '../../services/voiceRecognition.service';
import { voiceCommandProcessor } from '../../services/voiceCommandProcessor.service';

export default {
  // Components
  VoiceDashboard,
  VoiceEnabledForm,
  VoiceAdminPanel,
  VoiceIntegration,
  VoiceWidget,
  VoiceAccessibility,

  // Context & Hooks
  VoiceProvider,
  useVoice,
  useVoiceNavigation,

  // Services
  voiceRecognitionService,
  voiceCommandProcessor,

  // Utilities
  VoiceAPI,
  VoiceUtils,
  VoiceConstants,
  setupVoiceForApp,
  createVoiceSecurityContext,
};
