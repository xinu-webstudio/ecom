import React, { useState } from 'react';
import { FacialLogin } from '../components/auth/FacialLogin';
import { FacialEnrollment } from '../components/auth/FacialEnrollment';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

type DemoStep = 'intro' | 'enrollment' | 'login' | 'success';

export const FacialLoginDemo: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<DemoStep>('intro');
  const [isEnrolled, setIsEnrolled] = useState(false);

  const handleEnrollmentSuccess = () => {
    setIsEnrolled(true);
    setCurrentStep('login');
    toast.success('Facial enrollment completed! Now try logging in.');
  };

  const handleLoginSuccess = (userId: string) => {
    setCurrentStep('success');
    toast.success(`Login successful! User ID: ${userId}`);
  };

  const handleLoginError = (error: string) => {
    toast.error(error);
  };

  const resetDemo = () => {
    setCurrentStep('intro');
    setIsEnrolled(false);
  };

  const startEnrollment = () => {
    setCurrentStep('enrollment');
  };

  const skipToLogin = () => {
    setCurrentStep('login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Icon icon="material-symbols:face" className="text-6xl text-blue-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Facial Recognition Demo
          </h1>
          <p className="text-gray-600 text-lg">
            Experience secure and convenient facial authentication
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${currentStep === 'intro' ? 'text-blue-600' : currentStep === 'enrollment' || currentStep === 'login' || currentStep === 'success' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === 'intro' ? 'bg-blue-600 text-white' : currentStep === 'enrollment' || currentStep === 'login' || currentStep === 'success' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                1
              </div>
              <span className="ml-2 font-medium">Introduction</span>
            </div>
            
            <div className={`w-8 h-0.5 ${currentStep === 'enrollment' || currentStep === 'login' || currentStep === 'success' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
            
            <div className={`flex items-center ${currentStep === 'enrollment' ? 'text-blue-600' : currentStep === 'login' || currentStep === 'success' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === 'enrollment' ? 'bg-blue-600 text-white' : currentStep === 'login' || currentStep === 'success' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                2
              </div>
              <span className="ml-2 font-medium">Enrollment</span>
            </div>
            
            <div className={`w-8 h-0.5 ${currentStep === 'login' || currentStep === 'success' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
            
            <div className={`flex items-center ${currentStep === 'login' ? 'text-blue-600' : currentStep === 'success' ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep === 'login' ? 'bg-blue-600 text-white' : currentStep === 'success' ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                3
              </div>
              <span className="ml-2 font-medium">Login</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {currentStep === 'intro' && (
            <div className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  Welcome to Facial Recognition
                </h2>
                <p className="text-gray-600 mb-6">
                  This demo will walk you through setting up and using facial recognition for secure login.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">Features:</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <Icon icon="material-symbols:security" className="text-green-600 mr-3" />
                      <span>Enhanced security with biometric authentication</span>
                    </div>
                    <div className="flex items-center">
                      <Icon icon="material-symbols:speed" className="text-blue-600 mr-3" />
                      <span>Quick and convenient login process</span>
                    </div>
                    <div className="flex items-center">
                      <Icon icon="material-symbols:privacy-tip" className="text-purple-600 mr-3" />
                      <span>Privacy-protected with encrypted data</span>
                    </div>
                    <div className="flex items-center">
                      <Icon icon="material-symbols:devices" className="text-orange-600 mr-3" />
                      <span>Works on any device with a camera</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800">How it works:</h3>
                  <div className="space-y-3 text-gray-600">
                    <div className="flex items-start">
                      <span className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-0.5">1</span>
                      <span>Enroll your face by capturing multiple photos</span>
                    </div>
                    <div className="flex items-start">
                      <span className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-0.5">2</span>
                      <span>Your facial features are encrypted and stored securely</span>
                    </div>
                    <div className="flex items-start">
                      <span className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 mt-0.5">3</span>
                      <span>Login instantly by looking at your camera</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-4 justify-center">
                <button
                  onClick={startEnrollment}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Icon icon="material-symbols:face-unlock" className="mr-2" />
                  Start Demo
                </button>
                <button
                  onClick={skipToLogin}
                  className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Skip to Login Demo
                </button>
              </div>
            </div>
          )}

          {currentStep === 'enrollment' && (
            <div className="p-8">
              <FacialEnrollment
                onSuccess={handleEnrollmentSuccess}
                onCancel={() => setCurrentStep('intro')}
              />
            </div>
          )}

          {currentStep === 'login' && (
            <div className="p-8">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Facial Login Demo
                </h2>
                <p className="text-gray-600">
                  {isEnrolled 
                    ? "Great! Now try logging in with your face." 
                    : "This demo shows how facial login works (enrollment required for real use)."}
                </p>
              </div>
              
              <FacialLogin
                onSuccess={handleLoginSuccess}
                onError={handleLoginError}
              />
              
              <div className="mt-6 text-center">
                <button
                  onClick={() => setCurrentStep('intro')}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  ← Back to Introduction
                </button>
              </div>
            </div>
          )}

          {currentStep === 'success' && (
            <div className="p-8 text-center">
              <Icon icon="material-symbols:check-circle" className="text-6xl text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Login Successful!
              </h2>
              <p className="text-gray-600 mb-6">
                You have successfully authenticated using facial recognition. This is how quick and secure your login experience can be!
              </p>
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-green-800 mb-2">What happened:</h3>
                <ul className="text-green-700 space-y-1 text-left">
                  <li>• Your face was captured and analyzed</li>
                  <li>• Facial features were compared with enrolled data</li>
                  <li>• Authentication was successful with high confidence</li>
                  <li>• Secure login token was generated</li>
                </ul>
              </div>

              <div className="flex space-x-4 justify-center">
                <button
                  onClick={resetDemo}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
                <a
                  href="/"
                  className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors inline-block"
                >
                  Go to Dashboard
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500">
          <p className="text-sm">
            This is a demonstration of facial recognition technology. 
            <br />
            Your privacy and security are our top priorities.
          </p>
        </div>
      </div>
    </div>
  );
};
