import { apiClient } from '@/server-action/utils/ApiGateway';
import { useState, useRef, useCallback } from 'react';
import { toast } from 'react-toastify';
import { encryptData } from '@/utils/Secure';
import { useQueryClient } from '@tanstack/react-query';

interface FacialRecognitionResult {
  success: boolean;
  userId?: string;
  confidence?: number;
  message?: string;
}

interface EnrollmentResult {
  success: boolean;
  faceId?: string;
  quality?: number;
  message?: string;
}

export const useFacialRecognition = () => {
  const queryClient = useQueryClient();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  /**
   * Start camera stream
   */
  const startCamera = useCallback(async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;

        // Wait for video to be ready
        return new Promise((resolve) => {
          const video = videoRef.current!;

          const onLoadedMetadata = () => {
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            resolve(true);
          };

          const onError = () => {
            video.removeEventListener('error', onError);
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            resolve(false);
          };

          video.addEventListener('loadedmetadata', onLoadedMetadata);
          video.addEventListener('error', onError);

          // Fallback timeout
          setTimeout(() => {
            video.removeEventListener('loadedmetadata', onLoadedMetadata);
            video.removeEventListener('error', onError);
            resolve(video.readyState >= 2);
          }, 5000);
        });
      }
      return false;
    } catch (error) {
      console.error('Camera access error:', error);
      toast.error('Failed to access camera. Please check permissions.');
      return false;
    }
  }, []);

  /**
   * Stop camera stream
   */
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  /**
   * Capture image from video stream
   */
  const captureImage = useCallback((): Promise<Blob | null> => {
    return new Promise((resolve, reject) => {
      if (!videoRef.current || !canvasRef.current) {
        reject(new Error('Video or canvas not available'));
        return;
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) {
        reject(new Error('Canvas context not available'));
        return;
      }

      // Check if video is ready and has dimensions
      if (video.readyState < 2) {
        reject(new Error('Video not ready'));
        return;
      }

      if (video.videoWidth === 0 || video.videoHeight === 0) {
        reject(new Error('Video has no dimensions'));
        return;
      }

      try {
        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw the current video frame to canvas
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert canvas to blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to create image blob'));
            }
          },
          'image/jpeg',
          0.8
        );
      } catch (error) {
        reject(new Error(`Failed to capture image: ${error}`));
      }
    });
  }, []);

  /**
   * Enroll user face
   */
  const enrollFace = useCallback(
    async (userId?: string): Promise<EnrollmentResult> => {
      setIsEnrolling(true);

      try {
        const imageBlob = await captureImage();
        if (!imageBlob) {
          throw new Error('Failed to capture image');
        }

        const token =
          localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
        console.log('Enrollment - Token:', token);
        console.log('Enrollment - Image blob size:', imageBlob.size);

        if (!token) {
          throw new Error('No authentication token found. Please login first.');
        }

        // Get user data from localStorage if userId not provided
        let targetUserId = userId;
        if (!targetUserId) {
          const userData = localStorage.getItem('user');
          if (userData) {
            const user = JSON.parse(userData);
            targetUserId = user._id;
          }
        }

        if (!targetUserId) {
          throw new Error('User ID not found. Please login first.');
        }

        const formData = new FormData();
        formData.append('image', imageBlob, 'face.jpg');
        formData.append('userId', targetUserId);

        // Use balanced endpoint for speed + security
        const response = await apiClient.post(
          '/face-recognition/enroll/balanced',
          formData
        );

        console.log('Enrollment - Response status:', response.status);
        const result = await response.data;
        console.log('Enrollment - Response data:', result);

        if (result.success) {
          toast.success('Face enrolled successfully!');
          return {
            success: true,
            faceId: result.data.faceId,
            quality: result.data.quality,
          };
        } else {
          toast.error(result.message || 'Face enrollment failed');
          return {
            success: false,
            message: result.message,
          };
        }
      } catch (error) {
        console.error('Face enrollment error:', error);
        toast.error('Failed to enroll face');
        return {
          success: false,
          message: 'Enrollment failed',
        };
      } finally {
        setIsEnrolling(false);
      }
    },
    [captureImage]
  );

  /**
   * Authenticate user using facial recognition
   */
  const authenticateUser =
    useCallback(async (): Promise<FacialRecognitionResult> => {
      setIsProcessing(true);

      try {
        const imageBlob = await captureImage();
        if (!imageBlob) {
          throw new Error('Failed to capture image');
        }

        const formData = new FormData();
        formData.append('image', imageBlob, 'face.jpg');

        // Use balanced endpoint for speed + security
        const response = await apiClient.post(
          'face-recognition/authenticate/balanced',
          formData
        );

        const result = await response.data;

        if (result.success) {
          // Check if user has admin/superadmin role (same as regular login)
          const user = result.data.user;
          console.log('🔍 Facial Auth - User data:', user);
          console.log('🔍 Facial Auth - User role:', user?.role);

          if (user?.role === 'superadmin' || user?.role === 'admin') {
            // Store authentication token and user data (exactly like regular login)
            localStorage.setItem('_UPLFMMATRIX', result.data.token);
            localStorage.setItem('_TFDSFUMATRIX', 'HVkaW9uZXBhbC5jb20iL');
            localStorage.setItem(
              '_GBLFMATRIX',
              'F1L22S.eLA000c2Vy2N.lIjoic3VwZXJhZG-iJTaG-HVkaW9uZXBhbC5jb20iL'
            );

            // Store user data
            localStorage.setItem('user', JSON.stringify(user));

            // Store encrypted welcome word (required for admin access)
            const originalWord = 'WELCOMESUPERADMIN';
            const encryptedWord = encryptData(originalWord);
            localStorage.setItem('_WBMJEBUJPMMATRIX', encryptedWord);

            toast.success('Facial authentication successful! Redirecting...');

            // Update React Query cache (same as regular login)
            queryClient.setQueryData(['auth'], {
              token: result.data.token,
              user: user,
            });
            queryClient.invalidateQueries({ queryKey: ['login'] });

            // Force page redirect to dashboard (similar to regular login)
            // setTimeout(() => {
            //   window.location.href = '/';
            // }, 1000);

            return {
              success: true,
              userId: result.data.userId,
              confidence: result.data.confidence,
            };
          } else {
            toast.error('Access Denied! Admin privileges required.');
            return {
              success: false,
              message: 'Access denied - insufficient privileges',
            };
          }
        } else {
          toast.error(result.message || 'Authentication failed');
          return {
            success: false,
            message: result.message,
          };
        }
      } catch (error) {
        console.error('Facial authentication error:', error);
        toast.error('Authentication failed');
        return {
          success: false,
          message: 'Authentication failed',
        };
      } finally {
        setIsProcessing(false);
      }
    }, [captureImage]);

  /**
   * Delete facial profile
   */
  const deleteFacialProfile = useCallback(async (): Promise<boolean> => {
    try {
      const token =
        localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
      const response = await apiClient.delete('/facial/profile', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.data;

      if (result.success) {
        toast.success('Facial profile deleted successfully');
        return true;
      } else {
        toast.error(result.message || 'Failed to delete facial profile');
        return false;
      }
    } catch (error) {
      console.error('Delete facial profile error:', error);
      toast.error('Failed to delete facial profile');
      return false;
    }
  }, []);

  /**
   * Update security settings
   */
  const updateSecuritySettings = useCallback(
    async (settings: {
      requireLiveness?: boolean;
      confidenceThreshold?: number;
      maxAttempts?: number;
    }): Promise<boolean> => {
      try {
        const response = await apiClient.patch(
          '/facial/security-settings',
          settings
        );

        const result = await response.data;

        if (result.success) {
          toast.success('Security settings updated successfully');
          return true;
        } else {
          toast.error(result.message || 'Failed to update security settings');
          return false;
        }
      } catch (error) {
        console.error('Update security settings error:', error);
        toast.error('Failed to update security settings');
        return false;
      }
    },
    []
  );

  /**
   * Get facial profile data
   */
  const getFacialProfile = useCallback(async () => {
    try {
      const token =
        localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
      const response = await apiClient.get('/facial/profile');

      if (response.data) {
        const result = await response.data;
        return result.data;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Get facial profile error:', error);
      return null;
    }
  }, []);

  /**
   * Get login history
   */
  const getLoginHistory = useCallback(async () => {
    try {
      const token =
        localStorage.getItem('_UPLFMMATRIX') || localStorage.getItem('token');
      const response = await apiClient.get('/facial/login-history');

      if (response.data) {
        const result = await response.data;
        return result.data;
      } else {
        return [];
      }
    } catch (error) {
      console.error('Get login history error:', error);
      return [];
    }
  }, []);

  return {
    videoRef,
    canvasRef,
    isProcessing,
    isEnrolling,
    startCamera,
    stopCamera,
    captureImage,
    enrollFace,
    authenticateUser,
    deleteFacialProfile,
    updateSecuritySettings,
    getFacialProfile,
    getLoginHistory,
  };
};
