import React, { useState, useEffect } from 'react';
import { useFacialRecognition } from '../hooks/useFacialRecognition';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';
import { apiClient } from '@/server-action/utils/ApiGateway';

interface FacialProfile {
  isActive: boolean;
  enrollmentPhotos: Array<{
    photoId: string;
    quality: number;
    timestamp: string;
  }>;
  securitySettings: {
    requireLiveness: boolean;
    confidenceThreshold: number;
    maxAttempts: number;
  };
  loginHistory: Array<{
    timestamp: string;
    confidence: number;
    success: boolean;
    ipAddress: string;
  }>;
  lastLogin?: string;
}

export const FacialDataManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'enrollment' | 'settings' | 'history'
  >('overview');
  const [facialProfile, setFacialProfile] = useState<FacialProfile | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [showEnrollment, setShowEnrollment] = useState(false);

  const {
    videoRef,
    canvasRef,
    isEnrolling,
    startCamera,
    stopCamera,
    enrollFace,
    deleteFacialProfile,
    updateSecuritySettings,
  } = useFacialRecognition();

  // Fetch facial profile data
  const fetchFacialProfile = async () => {
    try {
      const token =
        localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
      const response = await apiClient.get('/facial/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data) {
        const result = await response.data;
        setFacialProfile(result.data);
      } else {
        setFacialProfile(null);
      }
    } catch (error) {
      console.error('Failed to fetch facial profile:', error);
      setFacialProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacialProfile();
  }, []);

  const startEnrollmentProcess = async () => {
    setShowEnrollment(true);

    try {
      const cameraStarted = await startCamera();
      if (!cameraStarted) {
        toast.error('Failed to access camera');
        setShowEnrollment(false);
        return;
      }

      // Give the camera a moment to stabilize
      toast.info(
        'Camera ready! Position your face and click "Capture Face" when ready.'
      );
    } catch (error) {
      console.error('Camera start error:', error);
      toast.error('Failed to start camera');
      setShowEnrollment(false);
    }
  };

  const handleCaptureFace = async () => {
    try {
      const result = await enrollFace();
      if (result.success) {
        toast.success('Face enrolled successfully!');
        await fetchFacialProfile(); // Refresh data
        stopCamera();
        setShowEnrollment(false);
      } else {
        toast.error(result.message || 'Enrollment failed');
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      toast.error(
        `Enrollment failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  };

  const handleDeleteProfile = async () => {
    if (
      window.confirm(
        'Are you sure you want to delete your facial data? This action cannot be undone.'
      )
    ) {
      const success = await deleteFacialProfile();
      if (success) {
        setFacialProfile(null);
        toast.success('Facial data deleted successfully');
      }
    }
  };

  const handleUpdateSettings = async (
    settings: Partial<FacialProfile['securitySettings']>
  ) => {
    const success = await updateSecuritySettings(settings);
    if (success) {
      await fetchFacialProfile(); // Refresh data
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading facial data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                <Icon
                  icon="material-symbols:face"
                  className="mr-3 text-blue-600"
                />
                Facial Data Management
              </h1>
              <p className="text-gray-600 mt-2">
                Manage your facial recognition settings and data
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  facialProfile?.isActive
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {facialProfile?.isActive ? 'Active' : 'Inactive'}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                {
                  id: 'overview',
                  label: 'Overview',
                  icon: 'material-symbols:dashboard',
                },
                {
                  id: 'enrollment',
                  label: 'Enrollment',
                  icon: 'material-symbols:face-unlock',
                },
                {
                  id: 'settings',
                  label: 'Security Settings',
                  icon: 'material-symbols:settings',
                },
                {
                  id: 'history',
                  label: 'Login History',
                  icon: 'material-symbols:history',
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon icon={tab.icon} className="mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800">Overview</h2>

              {!facialProfile ? (
                <div className="text-center py-12">
                  <Icon
                    icon="material-symbols:face-off"
                    className="text-6xl text-gray-400 mx-auto mb-4"
                  />
                  <h3 className="text-lg font-medium text-gray-800 mb-2">
                    No Facial Data Found
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Get started by enrolling your face for secure authentication
                  </p>
                  <button
                    onClick={() => setActiveTab('enrollment')}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Get Started
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Status Card */}
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <Icon
                        icon="material-symbols:security"
                        className="text-2xl text-blue-600"
                      />
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          facialProfile.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {facialProfile.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-800">
                      Security Status
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Facial recognition is{' '}
                      {facialProfile.isActive ? 'enabled' : 'disabled'}
                    </p>
                  </div>

                  {/* Enrollment Photos */}
                  <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <Icon
                        icon="material-symbols:photo-camera"
                        className="text-2xl text-green-600"
                      />
                      <span className="text-lg font-bold text-green-800">
                        {facialProfile.enrollmentPhotos?.length || 0}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-800">
                      Enrolled Photos
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Photos used for recognition
                    </p>
                  </div>

                  {/* Last Login */}
                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-6 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <Icon
                        icon="material-symbols:login"
                        className="text-2xl text-purple-600"
                      />
                    </div>
                    <h3 className="font-semibold text-gray-800">Last Login</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {facialProfile.lastLogin
                        ? new Date(facialProfile.lastLogin).toLocaleDateString()
                        : 'Never'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'enrollment' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">
                  Facial Enrollment
                </h2>
                {facialProfile && (
                  <button
                    onClick={handleDeleteProfile}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center"
                  >
                    <Icon icon="material-symbols:delete" className="mr-2" />
                    Delete All Data
                  </button>
                )}
              </div>

              {showEnrollment ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <p className="text-blue-800">
                        Camera is active. Position your face clearly in the
                        frame and click "Capture Face" when ready.
                      </p>
                    </div>
                  </div>

                  <div className="relative bg-gray-100 rounded-lg overflow-hidden">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-80 object-cover"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />

                    {isEnrolling && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <div className="text-white text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                          <p>Processing...</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={handleCaptureFace}
                      disabled={isEnrolling}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      {isEnrolling ? 'Processing...' : 'Capture Face'}
                    </button>
                    <button
                      onClick={() => {
                        stopCamera();
                        setShowEnrollment(false);
                      }}
                      className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Icon
                    icon="material-symbols:face-unlock"
                    className="text-6xl text-blue-600 mx-auto mb-4"
                  />
                  <h3 className="text-lg font-medium text-gray-800 mb-2">
                    {facialProfile ? 'Re-enroll Your Face' : 'Enroll Your Face'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {facialProfile
                      ? 'Update your facial data for better recognition accuracy'
                      : 'Set up facial recognition for secure login'}
                  </p>
                  <button
                    onClick={startEnrollmentProcess}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    Start Enrollment
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && facialProfile && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800">
                Security Settings
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confidence Threshold
                    </label>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.1"
                      value={facialProfile.securitySettings.confidenceThreshold}
                      onChange={(e) =>
                        handleUpdateSettings({
                          confidenceThreshold: parseFloat(e.target.value),
                        })
                      }
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Low (0.1)</span>
                      <span>
                        Current:{' '}
                        {facialProfile.securitySettings.confidenceThreshold}
                      </span>
                      <span>High (1.0)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maximum Login Attempts
                    </label>
                    <select
                      value={facialProfile.securitySettings.maxAttempts}
                      onChange={(e) =>
                        handleUpdateSettings({
                          maxAttempts: parseInt(e.target.value),
                        })
                      }
                      className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                      <option value={1}>1 attempt</option>
                      <option value={3}>3 attempts</option>
                      <option value={5}>5 attempts</option>
                      <option value={10}>10 attempts</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-800">
                        Liveness Detection
                      </h4>
                      <p className="text-sm text-gray-600">
                        Require real person detection
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={facialProfile.securitySettings.requireLiveness}
                        onChange={(e) =>
                          handleUpdateSettings({
                            requireLiveness: e.target.checked,
                          })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && facialProfile && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800">
                Login History
              </h2>

              {facialProfile.loginHistory?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date & Time
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Confidence
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          IP Address
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {facialProfile.loginHistory.map((entry, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(entry.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                entry.success
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {entry.success ? 'Success' : 'Failed'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {Math.round(entry.confidence * 100)}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {entry.ipAddress}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Icon
                    icon="material-symbols:history"
                    className="text-6xl text-gray-400 mx-auto mb-4"
                  />
                  <h3 className="text-lg font-medium text-gray-800 mb-2">
                    No Login History
                  </h3>
                  <p className="text-gray-600">
                    Your facial login attempts will appear here
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
