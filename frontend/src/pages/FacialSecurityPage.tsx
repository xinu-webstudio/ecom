import React, { useState, useEffect } from 'react';
import { FacialDataManagement } from './FacialDataManagement';
import { FacialDataOnboarding } from '../components/facial/FacialDataOnboarding';
import { FacialDataWidget } from '../components/facial/FacialDataWidget';
import { Icon } from '@iconify/react';

type PageView = 'widget' | 'onboarding' | 'management';

export const FacialSecurityPage: React.FC = () => {
  const [currentView, setCurrentView] = useState<PageView>('widget');
  const [isFirstTime, setIsFirstTime] = useState(false);

  useEffect(() => {
    // Check if user has seen the onboarding before
    const hasSeenOnboarding = localStorage.getItem('facial_onboarding_completed');
    if (!hasSeenOnboarding) {
      setIsFirstTime(true);
      setCurrentView('onboarding');
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('facial_onboarding_completed', 'true');
    setCurrentView('management');
  };

  const handleOnboardingSkip = () => {
    localStorage.setItem('facial_onboarding_completed', 'true');
    setCurrentView('widget');
  };

  const handleWidgetManage = () => {
    setCurrentView('management');
  };

  const handleWidgetEnroll = () => {
    setCurrentView('onboarding');
  };

  const goBackToWidget = () => {
    setCurrentView('widget');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={goBackToWidget}
                className="text-gray-600 hover:text-gray-800"
              >
                <Icon icon="material-symbols:arrow-back" className="text-xl" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Facial Security</h1>
                <p className="text-gray-600">
                  {currentView === 'onboarding' && 'Get started with facial recognition'}
                  {currentView === 'management' && 'Manage your facial data and settings'}
                  {currentView === 'widget' && 'Overview of your facial security status'}
                </p>
              </div>
            </div>
            
            {/* Navigation Pills */}
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentView('widget')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentView === 'widget'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setCurrentView('onboarding')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentView === 'onboarding'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                Setup Guide
              </button>
              <button
                onClick={() => setCurrentView('management')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentView === 'management'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                Manage Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {currentView === 'widget' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Main Widget */}
            <FacialDataWidget
              onManageClick={handleWidgetManage}
              onEnrollClick={handleWidgetEnroll}
              compact={false}
            />

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                <Icon icon="material-symbols:face-unlock" className="text-4xl text-blue-600 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-800 mb-2">Quick Setup</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Get started with facial recognition in just a few minutes
                </p>
                <button
                  onClick={handleWidgetEnroll}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Start Setup
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                <Icon icon="material-symbols:settings" className="text-4xl text-green-600 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-800 mb-2">Manage Settings</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Configure security settings and view your data
                </p>
                <button
                  onClick={handleWidgetManage}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  Open Settings
                </button>
              </div>

              <div className="bg-white rounded-lg shadow-sm border p-6 text-center">
                <Icon icon="material-symbols:help" className="text-4xl text-purple-600 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-800 mb-2">Learn More</h3>
                <p className="text-gray-600 text-sm mb-4">
                  Understand how facial recognition works and its benefits
                </p>
                <button
                  onClick={() => setCurrentView('onboarding')}
                  className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-purple-700 transition-colors"
                >
                  View Guide
                </button>
              </div>
            </div>

            {/* Security Information */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Icon icon="material-symbols:security" className="mr-2 text-blue-600" />
                Security & Privacy
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">How We Protect Your Data</h4>
                  <ul className="space-y-2 text-gray-600 text-sm">
                    <li className="flex items-start">
                      <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      End-to-end encryption of all facial data
                    </li>
                    <li className="flex items-start">
                      <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      No raw images stored, only encrypted templates
                    </li>
                    <li className="flex items-start">
                      <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      Data never shared with third parties
                    </li>
                    <li className="flex items-start">
                      <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                      Complete data deletion available anytime
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-gray-800 mb-2">Your Control</h4>
                  <ul className="space-y-2 text-gray-600 text-sm">
                    <li className="flex items-start">
                      <Icon icon="material-symbols:toggle-on" className="text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                      Enable or disable facial recognition anytime
                    </li>
                    <li className="flex items-start">
                      <Icon icon="material-symbols:delete" className="text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                      Delete all facial data with one click
                    </li>
                    <li className="flex items-start">
                      <Icon icon="material-symbols:tune" className="text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                      Adjust security settings to your preference
                    </li>
                    <li className="flex items-start">
                      <Icon icon="material-symbols:history" className="text-orange-600 mr-2 mt-0.5 flex-shrink-0" />
                      View complete login history and activity
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentView === 'onboarding' && (
          <FacialDataOnboarding
            onComplete={handleOnboardingComplete}
            onSkip={handleOnboardingSkip}
          />
        )}

        {currentView === 'management' && (
          <FacialDataManagement />
        )}
      </div>

      {/* Footer */}
      <div className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-gray-500 text-sm">
            <p>
              Your privacy and security are our top priorities. 
              <a href="/privacy" className="text-blue-600 hover:text-blue-700 ml-1">
                Learn more about our privacy policy
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
