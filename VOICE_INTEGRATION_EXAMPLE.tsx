// Complete Voice Integration Example
// This file shows how to integrate the voice system into your existing React app

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { VoiceProvider } from './src/contexts/VoiceContext';
import VoiceWidget from './src/components/VoiceWidget/VoiceWidget';
import VoiceAccessibility from './src/components/VoiceAccessibility/VoiceAccessibility';
import { useVoiceNavigation, useVoicePageActions } from './src/hooks/useVoiceNavigation';
import { useVoice, useVoiceFeedback } from './src/contexts/VoiceContext';

// Mock device info extraction (replace with your actual implementation)
const extractDeviceInfo = () => ({
  deviceFingerprint: 'mock_fingerprint_' + Date.now(),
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

// Main App Component with Voice Integration
function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Mock user authentication (replace with your auth system)
  useEffect(() => {
    // Simulate user login
    setCurrentUser({ id: 'user123', name: 'John Doe' });
  }, []);

  // Create security context for voice system
  const deviceInfo = extractDeviceInfo();
  const securityMetrics = analyzeSecurityRisk();
  
  const securityContext = {
    deviceFingerprint: deviceInfo.deviceFingerprint,
    userId: currentUser?.id,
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

  return (
    <VoiceProvider 
      config={voiceConfig}
      securityContext={securityContext}
      onCommand={(command) => console.log('Voice command:', command)}
      onError={(error) => console.error('Voice error:', error)}
    >
      <Router>
        <div className="app">
          {/* Your existing app structure */}
          <Header />
          <MainContent />
          
          {/* Voice Components */}
          <VoiceWidget 
            position="bottom-right"
            size="medium"
            theme="auto"
            showTranscript={true}
            showFeedback={true}
            minimizable={true}
            draggable={false}
          />
          
          {/* Accessibility Features */}
          <VoiceAccessibility 
            enableScreenReader={true}
            enableKeyboardShortcuts={true}
            enableHighContrast={false}
            announcePageChanges={true}
          />
        </div>
      </Router>
    </VoiceProvider>
  );
}

// Header Component with Voice Integration
function Header() {
  const { speakFeedback } = useVoiceFeedback();
  const { announceNavigationHelp } = useVoiceNavigation();

  return (
    <header className="app-header">
      <h1>E-Commerce App</h1>
      <nav>
        <button onClick={() => speakFeedback('Navigation menu opened')}>
          Menu
        </button>
        <button onClick={announceNavigationHelp}>
          Voice Help
        </button>
      </nav>
    </header>
  );
}

// Main Content with Routes
function MainContent() {
  return (
    <main>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </main>
  );
}

// Example Page Components with Voice Integration

// Home Page
function HomePage() {
  const { announceCurrentPage } = useVoiceNavigation();
  const { scrollToTop } = useVoicePageActions();

  useEffect(() => {
    announceCurrentPage();
  }, []);

  return (
    <div className="home-page">
      <h1>Welcome to Our Store</h1>
      <p>Use voice commands to navigate. Say "help" for available commands.</p>
      
      {/* Voice-controllable buttons */}
      <div className="action-buttons">
        <button 
          data-voice-target="shop-now"
          onClick={() => window.location.href = '/products'}
        >
          Shop Now
        </button>
        <button 
          data-voice-target="view-cart"
          onClick={() => window.location.href = '/cart'}
        >
          View Cart
        </button>
      </div>
    </div>
  );
}

// Dashboard with Voice Analytics
function Dashboard() {
  const { state } = useVoice();
  const { announceCurrentPage } = useVoiceNavigation();
  const [voiceAnalytics, setVoiceAnalytics] = useState<any>(null);

  useEffect(() => {
    announceCurrentPage();
    
    // Fetch voice analytics (mock data)
    setVoiceAnalytics({
      totalCommands: 45,
      successRate: 0.94,
      mostUsedCommands: ['go to products', 'search for', 'add to cart'],
      lastUsed: new Date()
    });
  }, []);

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      {/* Voice Status */}
      <div className="voice-status">
        <h2>Voice Control Status</h2>
        <p>Status: {state.isListening ? 'Listening' : 'Ready'}</p>
        <p>Last Command: {state.lastCommand?.command || 'None'}</p>
      </div>

      {/* Voice Analytics */}
      {voiceAnalytics && (
        <div className="voice-analytics">
          <h2>Voice Usage Analytics</h2>
          <p>Total Commands: {voiceAnalytics.totalCommands}</p>
          <p>Success Rate: {(voiceAnalytics.successRate * 100).toFixed(1)}%</p>
          <p>Most Used: {voiceAnalytics.mostUsedCommands.join(', ')}</p>
        </div>
      )}
    </div>
  );
}

// Products Page with Voice Search
function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const { announceCurrentPage } = useVoiceNavigation();

  useEffect(() => {
    announceCurrentPage();
    
    // Mock products
    setProducts([
      { id: 1, name: 'Laptop', price: 999 },
      { id: 2, name: 'Phone', price: 699 },
      { id: 3, name: 'Headphones', price: 199 }
    ]);
  }, []);

  // Voice-controlled search
  const handleVoiceSearch = (query: string) => {
    setSearchQuery(query);
    // Perform search logic
    console.log('Voice search for:', query);
  };

  return (
    <div className="products-page">
      <h1>Products</h1>
      
      {/* Voice-controllable search */}
      <div className="search-section">
        <input
          type="search"
          placeholder="Search products... (or use voice)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-voice-field="search"
        />
      </div>

      {/* Product list */}
      <div className="products-grid">
        {products.map(product => (
          <div key={product.id} className="product-card">
            <h3>{product.name}</h3>
            <p>${product.price}</p>
            <button 
              data-voice-target={`add-${product.name.toLowerCase()}`}
              onClick={() => console.log('Added to cart:', product.name)}
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// Settings Page with Voice Configuration
function SettingsPage() {
  const { state, updateConfig } = useVoice();
  const { announceCurrentPage } = useVoiceNavigation();

  useEffect(() => {
    announceCurrentPage();
  }, []);

  const handleVoiceSettingChange = (setting: string, value: any) => {
    updateConfig({ [setting]: value });
  };

  return (
    <div className="settings-page">
      <h1>Settings</h1>
      
      <div className="voice-settings">
        <h2>Voice Control Settings</h2>
        
        <div className="setting-item">
          <label>
            <input
              type="checkbox"
              checked={state.config.voiceFeedback}
              onChange={(e) => handleVoiceSettingChange('voiceFeedback', e.target.checked)}
            />
            Enable Voice Feedback
          </label>
        </div>

        <div className="setting-item">
          <label>
            Confidence Threshold:
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={state.config.confidenceThreshold}
              onChange={(e) => handleVoiceSettingChange('confidenceThreshold', parseFloat(e.target.value))}
            />
            {state.config.confidenceThreshold}
          </label>
        </div>

        <div className="setting-item">
          <label>
            Language:
            <select
              value={state.config.language}
              onChange={(e) => handleVoiceSettingChange('language', e.target.value)}
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="es-ES">Spanish</option>
              <option value="fr-FR">French</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}

// Cart Page
function CartPage() {
  const { announceCurrentPage } = useVoiceNavigation();

  useEffect(() => {
    announceCurrentPage();
  }, []);

  return (
    <div className="cart-page">
      <h1>Shopping Cart</h1>
      <p>Your cart is empty. Say "go to products" to start shopping!</p>
      
      <button 
        data-voice-target="checkout"
        onClick={() => window.location.href = '/checkout'}
      >
        Proceed to Checkout
      </button>
    </div>
  );
}

// Profile Page
function ProfilePage() {
  const { announceCurrentPage } = useVoiceNavigation();

  useEffect(() => {
    announceCurrentPage();
  }, []);

  return (
    <div className="profile-page">
      <h1>User Profile</h1>
      
      {/* Voice-fillable form */}
      <form className="profile-form">
        <div className="form-group">
          <label htmlFor="name">Name:</label>
          <input
            id="name"
            type="text"
            data-voice-field="name"
            placeholder="Enter your name"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            id="email"
            type="email"
            data-voice-field="email"
            placeholder="Enter your email"
          />
        </div>
        
        <button 
          type="submit"
          data-voice-target="save-profile"
        >
          Save Profile
        </button>
      </form>
    </div>
  );
}

export default App;
