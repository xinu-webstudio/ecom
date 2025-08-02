import React, { useState } from 'react';
import { useFacialRecognition } from '../../hooks/useFacialRecognition';
import { Icon } from '@iconify/react';
import { toast } from 'react-toastify';

interface DebugInfo {
  step?: string;
  cameraStarted?: boolean;
  videoElement?: boolean;
  canvasElement?: boolean;
  error?: string;
  captureError?: string;
  previewUrl?: string;
  [key: string]: any;
}

export const FacialDebugger: React.FC = () => {
  const [debugInfo, setDebugInfo] = useState<DebugInfo>({});
  const [step, setStep] = useState<'idle' | 'camera' | 'capture' | 'result'>(
    'idle'
  );

  const {
    videoRef,
    canvasRef,
    isProcessing,
    isEnrolling,
    startCamera,
    stopCamera,
    captureImage,
  } = useFacialRecognition();

  const handleStartCamera = async () => {
    setStep('camera');
    setDebugInfo({ step: 'Starting camera...' });

    try {
      const result = await startCamera();
      setDebugInfo((prev) => ({
        ...prev,
        cameraStarted: result,
        videoElement: !!videoRef.current,
        canvasElement: !!canvasRef.current,
      }));

      if (result) {
        toast.success('Camera started successfully');

        // Check video properties after a delay
        setTimeout(() => {
          if (videoRef.current) {
            setDebugInfo((prev) => ({
              ...prev,
              videoWidth: videoRef.current?.videoWidth,
              videoHeight: videoRef.current?.videoHeight,
              readyState: videoRef.current?.readyState,
              srcObject: !!videoRef.current?.srcObject,
            }));
          }
        }, 2000);
      } else {
        toast.error('Failed to start camera');
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      setDebugInfo((prev: DebugInfo) => ({ ...prev, error: errorMessage }));
      toast.error('Camera error');
    }
  };

  const handleCaptureImage = async () => {
    setStep('capture');
    setDebugInfo((prev) => ({ ...prev, step: 'Capturing image...' }));

    try {
      const blob = await captureImage();
      setStep('result');

      setDebugInfo((prev) => ({
        ...prev,
        captureSuccess: !!blob,
        blobSize: blob?.size,
        blobType: blob?.type,
      }));

      if (blob) {
        toast.success(`Image captured! Size: ${blob.size} bytes`);

        // Create preview URL
        const previewUrl = URL.createObjectURL(blob);
        setDebugInfo((prev) => ({ ...prev, previewUrl }));
      } else {
        toast.error('Failed to capture image');
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      setDebugInfo((prev: DebugInfo) => ({
        ...prev,
        captureError: errorMessage,
      }));
      toast.error(`Capture error: ${errorMessage}`);
    }
  };

  const handleStopCamera = () => {
    stopCamera();
    setStep('idle');
    setDebugInfo({});
    toast.info('Camera stopped');
  };

  const resetDebugger = () => {
    handleStopCamera();
    setDebugInfo({});
    setStep('idle');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <Icon
          icon="material-symbols:bug-report"
          className="text-4xl text-orange-600 mx-auto mb-2"
        />
        <h2 className="text-2xl font-bold text-gray-800">
          Facial Recognition Debugger
        </h2>
        <p className="text-gray-600">
          Test and debug facial recognition functionality
        </p>
      </div>

      {/* Controls */}
      <div className="flex justify-center space-x-4 mb-6">
        <button
          onClick={handleStartCamera}
          disabled={step !== 'idle'}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          Start Camera
        </button>
        <button
          onClick={handleCaptureImage}
          disabled={step !== 'camera'}
          className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          Capture Image
        </button>
        <button
          onClick={handleStopCamera}
          disabled={step === 'idle'}
          className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
        >
          Stop Camera
        </button>
        <button
          onClick={resetDebugger}
          className="bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700 transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Status */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Camera Feed */}
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">Camera Feed</h3>
          <div className="relative bg-gray-100 rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-64 object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {(isProcessing || isEnrolling) && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-white text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                  <p>Processing...</p>
                </div>
              </div>
            )}

            {step === 'idle' && (
              <div className="absolute inset-0 bg-gray-200 flex items-center justify-center">
                <div className="text-gray-500 text-center">
                  <Icon
                    icon="material-symbols:videocam-off"
                    className="text-4xl mb-2"
                  />
                  <p>Camera not started</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Captured Image Preview */}
        <div>
          <h3 className="font-semibold text-gray-800 mb-3">Captured Image</h3>
          <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
            {debugInfo.previewUrl ? (
              <img
                src={debugInfo.previewUrl}
                alt="Captured"
                className="max-w-full max-h-full object-contain rounded"
              />
            ) : (
              <div className="text-gray-500 text-center">
                <Icon icon="material-symbols:image" className="text-4xl mb-2" />
                <p>No image captured</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Debug Information */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold text-gray-800 mb-3">Debug Information</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Current State</h4>
            <ul className="text-sm space-y-1">
              <li>
                <span className="font-medium">Step:</span>
                <span
                  className={`ml-2 px-2 py-1 rounded text-xs ${
                    step === 'idle'
                      ? 'bg-gray-200 text-gray-700'
                      : step === 'camera'
                        ? 'bg-blue-200 text-blue-700'
                        : step === 'capture'
                          ? 'bg-yellow-200 text-yellow-700'
                          : 'bg-green-200 text-green-700'
                  }`}
                >
                  {step}
                </span>
              </li>
              <li>
                <span className="font-medium">Processing:</span>{' '}
                {isProcessing ? 'Yes' : 'No'}
              </li>
              <li>
                <span className="font-medium">Enrolling:</span>{' '}
                {isEnrolling ? 'Yes' : 'No'}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-gray-700 mb-2">Video Properties</h4>
            <ul className="text-sm space-y-1">
              <li>
                <span className="font-medium">Width:</span>{' '}
                {debugInfo.videoWidth || 'N/A'}
              </li>
              <li>
                <span className="font-medium">Height:</span>{' '}
                {debugInfo.videoHeight || 'N/A'}
              </li>
              <li>
                <span className="font-medium">Ready State:</span>{' '}
                {debugInfo.readyState || 'N/A'}
              </li>
              <li>
                <span className="font-medium">Has Source:</span>{' '}
                {debugInfo.srcObject ? 'Yes' : 'No'}
              </li>
            </ul>
          </div>
        </div>

        {debugInfo.captureSuccess !== undefined && (
          <div className="mt-4">
            <h4 className="font-medium text-gray-700 mb-2">Capture Results</h4>
            <ul className="text-sm space-y-1">
              <li>
                <span className="font-medium">Success:</span>{' '}
                {debugInfo.captureSuccess ? 'Yes' : 'No'}
              </li>
              <li>
                <span className="font-medium">Blob Size:</span>{' '}
                {debugInfo.blobSize || 'N/A'} bytes
              </li>
              <li>
                <span className="font-medium">Blob Type:</span>{' '}
                {debugInfo.blobType || 'N/A'}
              </li>
            </ul>
          </div>
        )}

        {(debugInfo.error || debugInfo.captureError) && (
          <div className="mt-4">
            <h4 className="font-medium text-red-700 mb-2">Errors</h4>
            <div className="bg-red-50 border border-red-200 rounded p-2 text-sm text-red-700">
              {debugInfo.error || debugInfo.captureError}
            </div>
          </div>
        )}

        <div className="mt-4">
          <h4 className="font-medium text-gray-700 mb-2">Raw Debug Data</h4>
          <pre className="bg-white border rounded p-2 text-xs overflow-auto max-h-32">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};
