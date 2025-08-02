import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

interface FacialDataOnboardingProps {
  onComplete?: () => void;
  onSkip?: () => void;
}

export const FacialDataOnboarding: React.FC<FacialDataOnboardingProps> = ({
  onComplete,
  onSkip,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleGetStarted = () => {
    toast.success('Redirecting to facial enrollment...');
    if (onComplete) {
      onComplete();
    }
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-blue-600">
            Step {currentStep} of {totalSteps}
          </span>
          <span className="text-sm text-gray-500">
            {Math.round((currentStep / totalSteps) * 100)}% Complete
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl shadow-lg p-8 min-h-[500px] flex flex-col justify-center">
        {currentStep === 1 && (
          <div className="text-center space-y-6">
            <Icon icon="material-symbols:face" className="text-8xl text-blue-600 mx-auto" />
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                Welcome to Facial Recognition
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Enhance your account security and enjoy convenient login with facial recognition technology. 
                Let's walk you through how it works and get you set up.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 mt-8">
              <div className="text-center">
                <Icon icon="material-symbols:security" className="text-4xl text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-800">Secure</h3>
                <p className="text-sm text-gray-600">Your facial data is encrypted and protected</p>
              </div>
              <div className="text-center">
                <Icon icon="material-symbols:speed" className="text-4xl text-blue-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-800">Fast</h3>
                <p className="text-sm text-gray-600">Login in seconds without typing passwords</p>
              </div>
              <div className="text-center">
                <Icon icon="material-symbols:privacy-tip" className="text-4xl text-purple-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-800">Private</h3>
                <p className="text-sm text-gray-600">Your data stays on our secure servers</p>
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Icon icon="material-symbols:how-to-reg" className="text-6xl text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                How Facial Recognition Works
              </h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Enrollment</h3>
                    <p className="text-gray-600">We capture multiple photos of your face to create a unique digital template</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Encryption</h3>
                    <p className="text-gray-600">Your facial template is encrypted and stored securely in our database</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-blue-100 text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Authentication</h3>
                    <p className="text-gray-600">When you login, we compare your live image with the stored template</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Security Features</h3>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex items-center">
                    <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2" />
                    Liveness detection prevents photo spoofing
                  </li>
                  <li className="flex items-center">
                    <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2" />
                    Encrypted storage with no raw images saved
                  </li>
                  <li className="flex items-center">
                    <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2" />
                    Configurable confidence thresholds
                  </li>
                  <li className="flex items-center">
                    <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2" />
                    Complete data deletion available anytime
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Icon icon="material-symbols:privacy-tip" className="text-6xl text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Your Privacy & Control
              </h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                  <h3 className="font-semibold text-purple-800 mb-3">What We Store</h3>
                  <ul className="space-y-2 text-purple-700">
                    <li>• Encrypted facial template (not actual photos)</li>
                    <li>• Quality scores and enrollment timestamps</li>
                    <li>• Login history and confidence scores</li>
                    <li>• Security settings and preferences</li>
                  </ul>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                  <h3 className="font-semibold text-green-800 mb-3">What We Don't Store</h3>
                  <ul className="space-y-2 text-green-700">
                    <li>• Raw photos or images of your face</li>
                    <li>• Unencrypted biometric data</li>
                    <li>• Data accessible to third parties</li>
                    <li>• Permanent or irrecoverable data</li>
                  </ul>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="font-semibold text-blue-800 mb-3">Your Control</h3>
                  <ul className="space-y-2 text-blue-700">
                    <li>• Enable or disable facial recognition anytime</li>
                    <li>• Delete all facial data with one click</li>
                    <li>• Adjust security settings to your preference</li>
                    <li>• View complete login history</li>
                    <li>• Re-enroll your face whenever needed</li>
                  </ul>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                  <h3 className="font-semibold text-yellow-800 mb-3">Important Notes</h3>
                  <ul className="space-y-2 text-yellow-700">
                    <li>• Facial recognition is optional</li>
                    <li>• Traditional login remains available</li>
                    <li>• Data is never shared or sold</li>
                    <li>• You can export or delete data anytime</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="text-center space-y-6">
            <Icon icon="material-symbols:rocket-launch" className="text-8xl text-green-600 mx-auto" />
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                You're all set to enable facial recognition! The enrollment process takes just a few minutes 
                and will significantly enhance your account security and login experience.
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-6 max-w-2xl mx-auto">
              <h3 className="font-semibold text-gray-800 mb-4">What happens next:</h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <Icon icon="material-symbols:photo-camera" className="text-2xl text-blue-600 mx-auto mb-2" />
                  <p className="font-medium">Capture Photos</p>
                  <p className="text-gray-600">Take 3-5 photos from different angles</p>
                </div>
                <div className="text-center">
                  <Icon icon="material-symbols:settings" className="text-2xl text-blue-600 mx-auto mb-2" />
                  <p className="font-medium">Configure Settings</p>
                  <p className="text-gray-600">Set your security preferences</p>
                </div>
                <div className="text-center">
                  <Icon icon="material-symbols:login" className="text-2xl text-blue-600 mx-auto mb-2" />
                  <p className="font-medium">Start Using</p>
                  <p className="text-gray-600">Login with your face instantly</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-4 mt-8">
              <button
                onClick={handleGetStarted}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
              >
                <Icon icon="material-symbols:face-unlock" className="mr-2" />
                Start Enrollment
              </button>
              <button
                onClick={handleSkip}
                className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mt-8">
        <button
          onClick={prevStep}
          disabled={currentStep === 1}
          className="flex items-center text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icon icon="material-symbols:arrow-back" className="mr-1" />
          Previous
        </button>
        
        <div className="flex space-x-2">
          {Array.from({ length: totalSteps }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentStep(i + 1)}
              className={`w-3 h-3 rounded-full transition-colors ${
                i + 1 === currentStep ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
        
        {currentStep < totalSteps ? (
          <button
            onClick={nextStep}
            className="flex items-center text-blue-600 hover:text-blue-700 font-medium"
          >
            Next
            <Icon icon="material-symbols:arrow-forward" className="ml-1" />
          </button>
        ) : (
          <button
            onClick={handleSkip}
            className="flex items-center text-gray-600 hover:text-gray-800"
          >
            Skip for now
            <Icon icon="material-symbols:arrow-forward" className="ml-1" />
          </button>
        )}
      </div>
    </div>
  );
};
