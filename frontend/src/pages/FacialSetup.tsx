import React, { useState } from 'react';
import { FacialEnrollment } from '../components/auth/FacialEnrollment';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

export const FacialSetupPage: React.FC = () => {
  const [showEnrollment, setShowEnrollment] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  const handleEnrollmentSuccess = () => {
    setIsEnrolled(true);
    setShowEnrollment(false);
    toast.success('Facial recognition has been set up successfully!');
  };

  const handleEnrollmentCancel = () => {
    setShowEnrollment(false);
  };

  const startEnrollment = () => {
    setShowEnrollment(true);
  };

  const deleteFacialProfile = async () => {
    if (window.confirm('Are you sure you want to remove facial recognition? You will need to set it up again to use this feature.')) {
      try {
        const response = await fetch('/api/v1/en/facial/profile', {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        const result = await response.json();

        if (result.success) {
          setIsEnrolled(false);
          toast.success('Facial recognition has been removed successfully');
        } else {
          toast.error(result.message || 'Failed to remove facial recognition');
        }
      } catch (error) {
        console.error('Delete facial profile error:', error);
        toast.error('Failed to remove facial recognition');
      }
    }
  };

  if (showEnrollment) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <FacialEnrollment
            onSuccess={handleEnrollmentSuccess}
            onCancel={handleEnrollmentCancel}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <Icon icon="material-symbols:face" className="text-6xl text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Facial Recognition Security
            </h1>
            <p className="text-gray-600">
              Enhance your account security with facial recognition login
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Benefits Section */}
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Why use facial recognition?
              </h2>
              <div className="space-y-4">
                <div className="flex items-start">
                  <Icon icon="material-symbols:security" className="text-green-600 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-800">Enhanced Security</h3>
                    <p className="text-sm text-gray-600">
                      Your face is unique and provides an additional layer of security
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Icon icon="material-symbols:speed" className="text-blue-600 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-800">Quick Access</h3>
                    <p className="text-sm text-gray-600">
                      Log in instantly without typing passwords
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Icon icon="material-symbols:privacy-tip" className="text-purple-600 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-800">Privacy Protected</h3>
                    <p className="text-sm text-gray-600">
                      Your facial data is encrypted and stored securely
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Icon icon="material-symbols:devices" className="text-orange-600 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-gray-800">Device Friendly</h3>
                    <p className="text-sm text-gray-600">
                      Works on any device with a camera
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Setup Section */}
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Setup Status
              </h2>
              
              {!isEnrolled ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <Icon icon="material-symbols:warning" className="text-yellow-600 mr-2" />
                    <span className="font-medium text-yellow-800">Not Set Up</span>
                  </div>
                  <p className="text-yellow-700 mb-4">
                    Facial recognition is not currently enabled for your account. Set it up now to enjoy secure and convenient login.
                  </p>
                  <button
                    onClick={startEnrollment}
                    className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                  >
                    <Icon icon="material-symbols:face-unlock" className="mr-2" />
                    Set Up Facial Recognition
                  </button>
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <div className="flex items-center mb-4">
                    <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2" />
                    <span className="font-medium text-green-800">Active</span>
                  </div>
                  <p className="text-green-700 mb-4">
                    Facial recognition is enabled for your account. You can now use it to log in securely.
                  </p>
                  <div className="space-y-3">
                    <button
                      onClick={startEnrollment}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                    >
                      <Icon icon="material-symbols:refresh" className="mr-2" />
                      Re-enroll Face
                    </button>
                    <button
                      onClick={deleteFacialProfile}
                      className="w-full bg-red-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center"
                    >
                      <Icon icon="material-symbols:delete" className="mr-2" />
                      Remove Facial Recognition
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Security Information */}
          <div className="mt-8 bg-gray-50 rounded-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center">
              <Icon icon="material-symbols:info" className="mr-2" />
              Security Information
            </h3>
            <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
              <div>
                <h4 className="font-medium text-gray-800 mb-2">Data Protection</h4>
                <ul className="space-y-1">
                  <li>• Facial data is encrypted using advanced algorithms</li>
                  <li>• Data is stored securely and never shared</li>
                  <li>• You can delete your facial data anytime</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-800 mb-2">How It Works</h4>
                <ul className="space-y-1">
                  <li>• We capture multiple angles of your face</li>
                  <li>• Create a unique encrypted template</li>
                  <li>• Compare during login for authentication</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Back to Dashboard */}
          <div className="mt-8 text-center">
            <a
              href="/"
              className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
            >
              <Icon icon="material-symbols:arrow-back" className="mr-2" />
              Back to Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
