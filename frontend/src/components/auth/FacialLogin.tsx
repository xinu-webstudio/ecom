import React, { useState, useEffect } from 'react';
import { useFacialRecognition } from '../../hooks/useFacialRecognition';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

interface FacialLoginProps {
  onSuccess?: (userId: string) => void;
  onError?: (error: string) => void;
}

export const FacialLogin: React.FC<FacialLoginProps> = ({
  onSuccess,
  onError,
}) => {
  const navigate = useNavigate();
  const [isActive, setIsActive] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const maxAttempts = 3;

  const {
    videoRef,
    canvasRef,
    isProcessing,
    startCamera,
    stopCamera,
    authenticateUser,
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
    } else if (countdown === 0 && isActive) {
      handleAuthentication();
    }
    return () => clearTimeout(timer);
  }, [countdown, isActive]);

  const startFacialLogin = async () => {
    const cameraStarted = await startCamera();
    if (cameraStarted) {
      setIsActive(true);
      setCountdown(3); // 3-second countdown
      toast.info(
        'Position your face in the camera and wait for authentication'
      );
    }
  };

  const stopFacialLogin = () => {
    setIsActive(false);
    setCountdown(0);
    stopCamera();
  };

  const handleAuthentication = async () => {
    if (attempts >= maxAttempts) {
      toast.error(
        'Maximum authentication attempts reached. Please try traditional login.'
      );
      stopFacialLogin();
      return;
    }

    try {
      const result = await authenticateUser();

      if (result.success) {
        toast.success(
          `Authentication successful! Confidence: ${Math.round((result.confidence || 0) * 100)}%`
        );
        stopFacialLogin();

        if (onSuccess && result.userId) {
          onSuccess(result.userId);
        } else {
          navigate('/'); // Navigate to dashboard on successful login
        }
      } else {
        setAttempts((prev) => prev + 1);
        const remainingAttempts = maxAttempts - attempts - 1;

        if (remainingAttempts > 0) {
          toast.warning(
            `Authentication failed. ${remainingAttempts} attempts remaining.`
          );
          setCountdown(3); // Try again after countdown
        } else {
          toast.error(
            'Facial authentication failed. Please use traditional login.'
          );
          stopFacialLogin();
          if (onError) {
            onError('Authentication failed after maximum attempts');
          }
        }
      }
    } catch (error) {
      console.error('Facial authentication error:', error);
      toast.error('Authentication error occurred');
      if (onError) {
        onError('Authentication error');
      }
    }
  };

  const resetAttempts = () => {
    setAttempts(0);
    if (isActive) {
      setCountdown(3);
    }
  };

  return (
    <div className="facial-login-container">
      <div className="facial-login-header">
        <h2>Facial Recognition Login</h2>
        <p>Use your face to securely log into your account</p>
      </div>

      <div className="camera-container">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`camera-feed ${isActive ? 'active' : ''}`}
          style={{
            width: '100%',
            maxWidth: '400px',
            height: 'auto',
            borderRadius: '8px',
            border: isActive ? '3px solid #4CAF50' : '2px solid #ddd',
          }}
        />

        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {countdown > 0 && (
          <div className="countdown-overlay">
            <div className="countdown-number">{countdown}</div>
            <p>Authentication starting in...</p>
          </div>
        )}

        {isProcessing && (
          <div className="processing-overlay">
            <div className="spinner"></div>
            <p>Authenticating...</p>
          </div>
        )}
      </div>

      <div className="facial-login-controls">
        {!isActive ? (
          <button
            onClick={startFacialLogin}
            className="start-facial-login-btn"
            disabled={isProcessing}
          >
            🔐 Start Facial Login
          </button>
        ) : (
          <div className="active-controls">
            <button onClick={stopFacialLogin} className="stop-facial-login-btn">
              ❌ Cancel
            </button>

            {attempts > 0 && attempts < maxAttempts && (
              <button onClick={resetAttempts} className="retry-btn">
                🔄 Try Again
              </button>
            )}
          </div>
        )}
      </div>

      <div className="facial-login-info">
        <div className="attempts-info">
          <p>
            Attempts: {attempts}/{maxAttempts}
          </p>
        </div>

        <div className="instructions">
          <h4>Instructions:</h4>
          <ul>
            <li>Position your face clearly in the camera</li>
            <li>Ensure good lighting</li>
            <li>Look directly at the camera</li>
            <li>Remove glasses or masks if possible</li>
            <li>Stay still during authentication</li>
          </ul>
        </div>

        <div className="fallback-options">
          <p>
            Having trouble? <a href="/auth-login">Use traditional login</a>
          </p>
        </div>
      </div>

      <style>{`
        .facial-login-container {
          max-width: 500px;
          margin: 0 auto;
          padding: 20px;
          text-align: center;
        }

        .facial-login-header h2 {
          color: #333;
          margin-bottom: 10px;
        }

        .facial-login-header p {
          color: #666;
          margin-bottom: 20px;
        }

        .camera-container {
          position: relative;
          margin-bottom: 20px;
        }

        .countdown-overlay,
        .processing-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          color: white;
          border-radius: 8px;
        }

        .countdown-number {
          font-size: 3rem;
          font-weight: bold;
          margin-bottom: 10px;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #4CAF50;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 10px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .facial-login-controls {
          margin-bottom: 20px;
        }

        .start-facial-login-btn,
        .stop-facial-login-btn,
        .retry-btn {
          padding: 12px 24px;
          margin: 5px;
          border: none;
          border-radius: 6px;
          font-size: 16px;
          cursor: pointer;
          transition: background-color 0.3s;
        }

        .start-facial-login-btn {
          background-color: #4CAF50;
          color: white;
        }

        .start-facial-login-btn:hover {
          background-color: #45a049;
        }

        .stop-facial-login-btn {
          background-color: #f44336;
          color: white;
        }

        .retry-btn {
          background-color: #2196F3;
          color: white;
        }

        .facial-login-info {
          text-align: left;
        }

        .instructions ul {
          padding-left: 20px;
        }

        .instructions li {
          margin-bottom: 5px;
        }

        .attempts-info {
          text-align: center;
          margin-bottom: 15px;
          font-weight: bold;
        }

        .fallback-options {
          text-align: center;
          margin-top: 20px;
        }

        .fallback-options a {
          color: #2196F3;
          text-decoration: none;
        }

        .fallback-options a:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
};
