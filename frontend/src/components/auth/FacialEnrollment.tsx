import React, { useState, useEffect } from 'react';
import { useFacialRecognition } from '../../hooks/useFacialRecognition';
import { toast } from 'react-toastify';
import { Icon } from '@iconify/react';

interface FacialEnrollmentProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const FacialEnrollment: React.FC<FacialEnrollmentProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [step, setStep] = useState<'instructions' | 'capture' | 'processing' | 'success'>('instructions');
  const [capturedPhotos, setCapturedPhotos] = useState<number>(0);
  const [countdown, setCountdown] = useState(0);
  const requiredPhotos = 3;

  const {
    videoRef,
    canvasRef,
    isEnrolling,
    startCamera,
    stopCamera,
    enrollFace,
    captureImage,
  } = useFacialRecognition();

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0 && step === 'capture') {
      handleCapture();
    }
    return () => clearTimeout(timer);
  }, [countdown, step]);

  const startEnrollment = async () => {
    const cameraStarted = await startCamera();
    if (cameraStarted) {
      setStep('capture');
      setCountdown(3);
      toast.info('Position your face in the camera. Capture starting in 3 seconds...');
    }
  };

  const handleCapture = async () => {
    try {
      const result = await enrollFace();
      
      if (result.success) {
        const newCount = capturedPhotos + 1;
        setCapturedPhotos(newCount);
        
        if (newCount >= requiredPhotos) {
          setStep('success');
          toast.success('Facial enrollment completed successfully!');
          stopCamera();
          if (onSuccess) {
            onSuccess();
          }
        } else {
          toast.success(`Photo ${newCount}/${requiredPhotos} captured successfully!`);
          setCountdown(3); // Prepare for next capture
        }
      } else {
        toast.error(result.message || 'Failed to capture face. Please try again.');
        setCountdown(3); // Try again
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      toast.error('Failed to enroll face. Please try again.');
      setCountdown(3);
    }
  };

  const resetEnrollment = () => {
    setStep('instructions');
    setCapturedPhotos(0);
    setCountdown(0);
    stopCamera();
  };

  const cancelEnrollment = () => {
    stopCamera();
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <Icon icon="material-symbols:face" className="text-6xl text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Facial Recognition Setup
        </h2>
        <p className="text-gray-600">
          Set up facial recognition for secure and convenient login
        </p>
      </div>

      {step === 'instructions' && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-800 mb-4">Before we start:</h3>
            <ul className="space-y-2 text-blue-700">
              <li className="flex items-start">
                <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                Ensure you're in a well-lit area
              </li>
              <li className="flex items-start">
                <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                Remove glasses, hats, or masks if possible
              </li>
              <li className="flex items-start">
                <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                Look directly at the camera
              </li>
              <li className="flex items-start">
                <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                Keep your face centered in the frame
              </li>
              <li className="flex items-start">
                <Icon icon="material-symbols:check-circle" className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                We'll capture {requiredPhotos} photos for better accuracy
              </li>
            </ul>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start">
              <Icon icon="material-symbols:warning" className="text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-yellow-800">Privacy Notice</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  Your facial data is encrypted and stored securely. It's only used for authentication purposes and is never shared.
                </p>
              </div>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={startEnrollment}
              className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <Icon icon="material-symbols:camera-alt" className="mr-2" />
              Start Enrollment
            </button>
            <button
              onClick={cancelEnrollment}
              className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {step === 'capture' && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="inline-flex items-center bg-blue-100 text-blue-800 px-4 py-2 rounded-full mb-4">
              <Icon icon="material-symbols:photo-camera" className="mr-2" />
              Photo {capturedPhotos + 1} of {requiredPhotos}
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

            {countdown > 0 && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-white text-center">
                  <div className="text-6xl font-bold mb-2">{countdown}</div>
                  <p className="text-lg">Get ready...</p>
                </div>
              </div>
            )}

            {isEnrolling && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-white text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                  <p className="text-lg">Processing...</p>
                </div>
              </div>
            )}

            {/* Face outline guide */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-80 border-4 border-white border-dashed rounded-full opacity-50"></div>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={resetEnrollment}
              className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Start Over
            </button>
            <button
              onClick={cancelEnrollment}
              className="flex-1 bg-red-200 text-red-700 py-3 px-6 rounded-lg font-medium hover:bg-red-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {step === 'success' && (
        <div className="text-center space-y-6">
          <div className="text-green-600">
            <Icon icon="material-symbols:check-circle" className="text-8xl mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Enrollment Complete!
            </h3>
            <p className="text-gray-600">
              Your facial recognition has been set up successfully. You can now use it to log in securely.
            </p>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-medium text-green-800 mb-2">What's next?</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• You can now use facial recognition to log in</li>
              <li>• Your facial data is encrypted and secure</li>
              <li>• You can disable this feature anytime in settings</li>
            </ul>
          </div>

          <button
            onClick={() => onSuccess && onSuccess()}
            className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
          >
            Continue
          </button>
        </div>
      )}
    </div>
  );
};
