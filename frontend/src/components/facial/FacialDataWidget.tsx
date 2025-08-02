import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

interface FacialDataWidgetProps {
  onManageClick?: () => void;
  onEnrollClick?: () => void;
  compact?: boolean;
}

interface FacialStatus {
  isEnrolled: boolean;
  isActive: boolean;
  enrollmentCount: number;
  lastLogin?: string;
  confidence?: number;
}

export const FacialDataWidget: React.FC<FacialDataWidgetProps> = ({
  onManageClick,
  onEnrollClick,
  compact = false,
}) => {
  const [facialStatus, setFacialStatus] = useState<FacialStatus>({
    isEnrolled: false,
    isActive: false,
    enrollmentCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFacialStatus();
  }, []);

  const fetchFacialStatus = async () => {
    try {
      const token =
        localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
      const response = await fetch('/api/v1/en/facial/profile', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setFacialStatus({
          isEnrolled: true,
          isActive: result.data.isActive,
          enrollmentCount: result.data.enrollmentPhotos?.length || 0,
          lastLogin: result.data.lastLogin,
          confidence: result.data.loginHistory?.[0]?.confidence,
        });
      } else {
        setFacialStatus({
          isEnrolled: false,
          isActive: false,
          enrollmentCount: 0,
        });
      }
    } catch (error) {
      console.error('Failed to fetch facial status:', error);
      setFacialStatus({
        isEnrolled: false,
        isActive: false,
        enrollmentCount: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickToggle = async () => {
    try {
      const token =
        localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
      const response = await fetch('/api/v1/en/facial/security-settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          isActive: !facialStatus.isActive,
        }),
      });

      if (response.ok) {
        setFacialStatus((prev) => ({ ...prev, isActive: !prev.isActive }));
        toast.success(
          `Facial recognition ${!facialStatus.isActive ? 'enabled' : 'disabled'}`
        );
      } else {
        toast.error('Failed to update settings');
      }
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  if (loading) {
    return (
      <div
        className={`bg-white rounded-lg shadow-sm border ${compact ? 'p-4' : 'p-6'}`}
      >
        <div className="animate-pulse">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                facialStatus.isEnrolled
                  ? facialStatus.isActive
                    ? 'bg-green-100 text-green-600'
                    : 'bg-yellow-100 text-yellow-600'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <Icon icon="material-symbols:face" className="text-xl" />
            </div>
            <div>
              <h3 className="font-medium text-gray-800">Facial Recognition</h3>
              <p className="text-sm text-gray-600">
                {facialStatus.isEnrolled
                  ? facialStatus.isActive
                    ? 'Active'
                    : 'Inactive'
                  : 'Not set up'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {facialStatus.isEnrolled && (
              <button
                onClick={handleQuickToggle}
                className={`w-8 h-5 rounded-full transition-colors ${
                  facialStatus.isActive ? 'bg-green-600' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    facialStatus.isActive ? 'translate-x-3' : 'translate-x-0.5'
                  }`}
                ></div>
              </button>
            )}
            <button
              onClick={facialStatus.isEnrolled ? onManageClick : onEnrollClick}
              className="text-blue-600 hover:text-blue-700"
            >
              <Icon icon="material-symbols:settings" className="text-lg" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              facialStatus.isEnrolled
                ? facialStatus.isActive
                  ? 'bg-green-100 text-green-600'
                  : 'bg-yellow-100 text-yellow-600'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Icon icon="material-symbols:face" className="text-2xl" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Facial Recognition
            </h3>
            <p className="text-gray-600">
              {facialStatus.isEnrolled
                ? 'Secure biometric authentication'
                : 'Enhanced security for your account'}
            </p>
          </div>
        </div>

        <div
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            facialStatus.isEnrolled
              ? facialStatus.isActive
                ? 'bg-green-100 text-green-800'
                : 'bg-yellow-100 text-yellow-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {facialStatus.isEnrolled
            ? facialStatus.isActive
              ? 'Active'
              : 'Inactive'
            : 'Not Set Up'}
        </div>
      </div>

      {facialStatus.isEnrolled ? (
        <div className="space-y-4">
          {/* Status Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Enrolled Photos</span>
                <span className="font-semibold text-gray-800">
                  {facialStatus.enrollmentCount}
                </span>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last Login</span>
                <span className="font-semibold text-gray-800">
                  {facialStatus.lastLogin
                    ? new Date(facialStatus.lastLogin).toLocaleDateString()
                    : 'Never'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex space-x-3">
            <button
              onClick={handleQuickToggle}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                facialStatus.isActive
                  ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                  : 'bg-green-100 text-green-800 hover:bg-green-200'
              }`}
            >
              {facialStatus.isActive ? 'Disable' : 'Enable'}
            </button>
            <button
              onClick={onManageClick}
              className="flex-1 bg-blue-100 text-blue-800 py-2 px-4 rounded-lg font-medium hover:bg-blue-200 transition-colors"
            >
              Manage
            </button>
          </div>

          {/* Security Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-start space-x-2">
              <Icon
                icon="material-symbols:info"
                className="text-blue-600 mt-0.5"
              />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Security Status</p>
                <p>
                  Your facial data is encrypted and secure.
                  {facialStatus.confidence &&
                    ` Last login confidence: ${Math.round(facialStatus.confidence * 100)}%`}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="text-center p-3">
              <Icon
                icon="material-symbols:security"
                className="text-2xl text-green-600 mx-auto mb-2"
              />
              <p className="text-sm font-medium text-gray-800">
                Enhanced Security
              </p>
            </div>
            <div className="text-center p-3">
              <Icon
                icon="material-symbols:speed"
                className="text-2xl text-blue-600 mx-auto mb-2"
              />
              <p className="text-sm font-medium text-gray-800">Quick Login</p>
            </div>
            <div className="text-center p-3">
              <Icon
                icon="material-symbols:privacy-tip"
                className="text-2xl text-purple-600 mx-auto mb-2"
              />
              <p className="text-sm font-medium text-gray-800">
                Privacy Protected
              </p>
            </div>
          </div>

          {/* Call to Action */}
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
            <div className="text-center">
              <h4 className="font-semibold text-blue-800 mb-2">
                Get Started with Facial Recognition
              </h4>
              <p className="text-sm text-blue-700 mb-4">
                Set up facial recognition in just a few minutes for secure and
                convenient login.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={onEnrollClick}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Set Up Now
                </button>
                <button
                  onClick={onManageClick}
                  className="flex-1 bg-white text-blue-600 py-2 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors border border-blue-200"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
