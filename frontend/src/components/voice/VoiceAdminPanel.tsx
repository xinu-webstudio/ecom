import React, { useState, useEffect } from 'react';

interface VoiceSystemStats {
  totalUsers: number;
  activeVoiceSessions: number;
  commandsToday: number;
  successRate: number;
  topCommands: Array<{ command: string; count: number }>;
  deviceBreakdown: Record<string, number>;
  securityEvents: number;
}

interface VoiceSystemSettings {
  globalVoiceEnabled: boolean;
  maxConcurrentSessions: number;
  commandRateLimit: number;
  securityThreshold: number;
  allowedLanguages: string[];
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

export const VoiceAdminPanel: React.FC = () => {
  const [stats, setStats] = useState<VoiceSystemStats | null>(null);
  const [settings, setSettings] = useState<VoiceSystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'logs' | 'users'>('overview');
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchSystemData();
  }, []);

  const fetchSystemData = async () => {
    setLoading(true);
    try {
      // Fetch system stats (mock data for now)
      const mockStats: VoiceSystemStats = {
        totalUsers: 1247,
        activeVoiceSessions: 23,
        commandsToday: 3456,
        successRate: 0.94,
        topCommands: [
          { command: 'go to dashboard', count: 456 },
          { command: 'search for products', count: 234 },
          { command: 'add to cart', count: 189 },
          { command: 'navigate to settings', count: 123 },
          { command: 'help', count: 98 }
        ],
        deviceBreakdown: {
          desktop: 65,
          mobile: 30,
          tablet: 5
        },
        securityEvents: 12
      };

      const mockSettings: VoiceSystemSettings = {
        globalVoiceEnabled: true,
        maxConcurrentSessions: 100,
        commandRateLimit: 30,
        securityThreshold: 70,
        allowedLanguages: ['en-US', 'en-GB', 'es-ES', 'fr-FR'],
        logLevel: 'info'
      };

      const mockLogs = [
        {
          timestamp: new Date().toISOString(),
          level: 'info',
          message: 'Voice command processed successfully',
          userId: 'user123',
          command: 'go to dashboard',
          deviceType: 'desktop'
        },
        {
          timestamp: new Date(Date.now() - 60000).toISOString(),
          level: 'warn',
          message: 'High risk user attempted voice command',
          userId: 'user456',
          command: 'navigate to admin',
          deviceType: 'mobile'
        },
        {
          timestamp: new Date(Date.now() - 120000).toISOString(),
          level: 'error',
          message: 'Voice recognition failed',
          userId: 'user789',
          error: 'Low confidence score',
          deviceType: 'desktop'
        }
      ];

      setStats(mockStats);
      setSettings(mockSettings);
      setLogs(mockLogs);
    } catch (error) {
      console.error('Failed to fetch system data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Partial<VoiceSystemSettings>) => {
    try {
      // In a real implementation, this would call your API
      setSettings(prev => prev ? { ...prev, ...newSettings } : null);
      console.log('Settings updated:', newSettings);
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const renderOverview = () => (
    <div className="overview-section">
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Users</h3>
          <div className="stat-value">{stats?.totalUsers.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <h3>Active Sessions</h3>
          <div className="stat-value">{stats?.activeVoiceSessions}</div>
        </div>
        <div className="stat-card">
          <h3>Commands Today</h3>
          <div className="stat-value">{stats?.commandsToday.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <h3>Success Rate</h3>
          <div className="stat-value">{((stats?.successRate || 0) * 100).toFixed(1)}%</div>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-card">
          <h3>Top Commands</h3>
          <div className="command-list">
            {stats?.topCommands.map((cmd, index) => (
              <div key={index} className="command-item">
                <span className="command-text">"{cmd.command}"</span>
                <span className="command-count">{cmd.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3>Device Breakdown</h3>
          <div className="device-breakdown">
            {stats && Object.entries(stats.deviceBreakdown).map(([device, percentage]) => (
              <div key={device} className="device-item">
                <span className="device-name">{device}</span>
                <div className="device-bar">
                  <div 
                    className="device-fill" 
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <span className="device-percentage">{percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {stats && stats.securityEvents > 0 && (
        <div className="security-alert">
          <h3>⚠️ Security Events</h3>
          <p>{stats.securityEvents} security events detected today. Review logs for details.</p>
        </div>
      )}
    </div>
  );

  const renderSettings = () => (
    <div className="settings-section">
      <div className="settings-form">
        <div className="setting-group">
          <h3>General Settings</h3>
          
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings?.globalVoiceEnabled || false}
                onChange={(e) => updateSettings({ globalVoiceEnabled: e.target.checked })}
              />
              Enable Voice Control Globally
            </label>
          </div>

          <div className="setting-item">
            <label>
              Max Concurrent Sessions:
              <input
                type="number"
                value={settings?.maxConcurrentSessions || 100}
                onChange={(e) => updateSettings({ maxConcurrentSessions: parseInt(e.target.value) })}
                min="1"
                max="1000"
              />
            </label>
          </div>

          <div className="setting-item">
            <label>
              Command Rate Limit (per minute):
              <input
                type="number"
                value={settings?.commandRateLimit || 30}
                onChange={(e) => updateSettings({ commandRateLimit: parseInt(e.target.value) })}
                min="1"
                max="100"
              />
            </label>
          </div>
        </div>

        <div className="setting-group">
          <h3>Security Settings</h3>
          
          <div className="setting-item">
            <label>
              Security Risk Threshold:
              <input
                type="range"
                min="0"
                max="100"
                value={settings?.securityThreshold || 70}
                onChange={(e) => updateSettings({ securityThreshold: parseInt(e.target.value) })}
              />
              <span>{settings?.securityThreshold || 70}</span>
            </label>
          </div>
        </div>

        <div className="setting-group">
          <h3>Language Settings</h3>
          
          <div className="setting-item">
            <label>Allowed Languages:</label>
            <div className="language-checkboxes">
              {['en-US', 'en-GB', 'es-ES', 'fr-FR', 'de-DE'].map(lang => (
                <label key={lang} className="language-option">
                  <input
                    type="checkbox"
                    checked={settings?.allowedLanguages.includes(lang) || false}
                    onChange={(e) => {
                      const current = settings?.allowedLanguages || [];
                      const updated = e.target.checked
                        ? [...current, lang]
                        : current.filter(l => l !== lang);
                      updateSettings({ allowedLanguages: updated });
                    }}
                  />
                  {lang}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="setting-group">
          <h3>Logging Settings</h3>
          
          <div className="setting-item">
            <label>
              Log Level:
              <select
                value={settings?.logLevel || 'info'}
                onChange={(e) => updateSettings({ logLevel: e.target.value as any })}
              >
                <option value="debug">Debug</option>
                <option value="info">Info</option>
                <option value="warn">Warning</option>
                <option value="error">Error</option>
              </select>
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLogs = () => (
    <div className="logs-section">
      <div className="logs-header">
        <h3>Recent Voice System Logs</h3>
        <button onClick={fetchSystemData} className="refresh-btn">
          🔄 Refresh
        </button>
      </div>
      
      <div className="logs-container">
        {logs.map((log, index) => (
          <div key={index} className={`log-entry log-${log.level}`}>
            <div className="log-timestamp">{new Date(log.timestamp).toLocaleString()}</div>
            <div className="log-level">{log.level.toUpperCase()}</div>
            <div className="log-message">{log.message}</div>
            <div className="log-details">
              {log.userId && <span>User: {log.userId}</span>}
              {log.command && <span>Command: "{log.command}"</span>}
              {log.deviceType && <span>Device: {log.deviceType}</span>}
              {log.error && <span>Error: {log.error}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="admin-panel loading">
        <div className="loading-spinner">Loading voice system data...</div>
      </div>
    );
  }

  return (
    <div className="voice-admin-panel">
      <div className="admin-header">
        <h1>🎤 Voice System Administration</h1>
        <p>Monitor and manage the voice-controlled interface system</p>
      </div>

      <div className="admin-tabs">
        <button 
          className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button 
          className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          Settings
        </button>
        <button 
          className={`tab ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          Logs
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'settings' && renderSettings()}
        {activeTab === 'logs' && renderLogs()}
      </div>

      <style>{`
        .voice-admin-panel {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .admin-header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e9ecef;
        }

        .admin-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 30px;
          border-bottom: 1px solid #e9ecef;
        }

        .tab {
          padding: 12px 24px;
          border: none;
          background: none;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          font-weight: 500;
          color: #6c757d;
        }

        .tab.active {
          color: #007bff;
          border-bottom-color: #007bff;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          text-align: center;
        }

        .stat-value {
          font-size: 2.5em;
          font-weight: bold;
          color: #007bff;
          margin-top: 10px;
        }

        .charts-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-bottom: 30px;
        }

        .chart-card {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .command-item, .device-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid #e9ecef;
        }

        .device-bar {
          flex: 1;
          height: 20px;
          background: #e9ecef;
          border-radius: 10px;
          margin: 0 15px;
          overflow: hidden;
        }

        .device-fill {
          height: 100%;
          background: #007bff;
          transition: width 0.3s ease;
        }

        .security-alert {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          border-radius: 8px;
          padding: 20px;
          color: #856404;
        }

        .settings-form {
          background: white;
          padding: 30px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .setting-group {
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e9ecef;
        }

        .setting-item {
          margin-bottom: 15px;
        }

        .setting-item label {
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 500;
        }

        .language-checkboxes {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 10px;
        }

        .language-option {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .logs-container {
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          max-height: 600px;
          overflow-y: auto;
        }

        .log-entry {
          padding: 15px;
          border-bottom: 1px solid #e9ecef;
          font-family: monospace;
          font-size: 14px;
        }

        .log-entry.log-error {
          background: #f8d7da;
          border-left: 4px solid #dc3545;
        }

        .log-entry.log-warn {
          background: #fff3cd;
          border-left: 4px solid #ffc107;
        }

        .log-entry.log-info {
          background: #d1ecf1;
          border-left: 4px solid #17a2b8;
        }

        .log-details {
          margin-top: 5px;
          font-size: 12px;
          color: #6c757d;
        }

        .log-details span {
          margin-right: 15px;
        }

        .refresh-btn {
          background: #28a745;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
        }

        .loading {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 400px;
        }

        .loading-spinner {
          font-size: 18px;
          color: #6c757d;
        }

        @media (max-width: 768px) {
          .charts-section {
            grid-template-columns: 1fr;
          }
          
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default VoiceAdminPanel;
