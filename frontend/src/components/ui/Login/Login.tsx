import { Icon } from '@iconify/react/dist/iconify.js';
import { useForm } from '@tanstack/react-form';
import { useLogin } from '../../../server-action/api/login';
import { useFacialRecognition } from '../../../hooks/useFacialRecognition';
import z from 'zod';
import { toast } from 'react-toastify';
import { useState } from 'react';

// Define the type for form values
type LoginFormValues = {
  email: string;
  password: string;
};

export const Login = () => {
  const { mutateAsync: createLogin } = useLogin();
  const [loginMethod, setLoginMethod] = useState<'traditional' | 'facial'>(
    'traditional'
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    videoRef,
    canvasRef,
    isProcessing: isFacialProcessing,
    startCamera,
    stopCamera,
    authenticateUser,
  } = useFacialRecognition();

  const userSchema = z.object({
    email: z
      .string()
      .email('Please enter a valid email address')
      .min(1, 'Email is required'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(50, 'Password is too long'),
  });

  const form = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    validators: {
      onChange: userSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await createLogin(value);
      } catch (error) {
        console.error('Login failed:', error);
        toast.error(error as string);
      }
    },
  });

  const handleFacialLogin = async () => {
    setIsProcessing(true);
    try {
      const cameraStarted = await startCamera();
      if (!cameraStarted) {
        toast.error('Failed to access camera. Please check permissions.');
        return;
      }

      toast.info('Position your face in the camera for authentication...');

      // Wait a moment for the camera to stabilize
      setTimeout(async () => {
        try {
          const result = await authenticateUser();

          if (result.success) {
            toast.success(
              `Facial authentication successful! Confidence: ${Math.round((result.confidence || 0) * 100)}%`
            );
            // The token is already stored by the useFacialRecognition hook
            window.location.href = '/'; // Redirect to dashboard
          } else {
            toast.error(result.message || 'Facial authentication failed');
          }
        } catch (error) {
          console.error('Facial authentication error:', error);
          toast.error('Facial authentication failed');
        } finally {
          stopCamera();
          setIsProcessing(false);
        }
      }, 2000);
    } catch (error) {
      console.error('Camera error:', error);
      toast.error('Failed to start facial authentication');
      setIsProcessing(false);
    }
  };

  const switchToTraditional = () => {
    setLoginMethod('traditional');
    stopCamera();
    setIsProcessing(false);
  };

  const switchToFacial = () => {
    setLoginMethod('facial');
  };

  return (
    <div className="w-full min-h-screen justify-center items-center bg-[#F0F6FA] xl:p-16 md:p-12 flex gap-4">
      <div className="md:flex justify-center items-center md:w-1/2 w-full h-full hidden">
        <img src="/login.png" alt="Login" className="w-[80%] h-[80%]" />
      </div>
      <div className="flex justify-center items-center md:w-1/2 w-full h-full md:p-0 p-10 ">
        <div className="xl:w-[80%] w-full h-full bg-white rounded-xl shadow-lg border flex flex-col items-center justify-start py-10 xl:pb-24 xl:gap-8 gap-6">
          <div className="flex flex-col items-center justify-center w-full">
            <img
              src="/bhansamart.png"
              alt="Bhansa Mart"
              className="xl:w-[16rem] xl:h-[16rem] md:w-[12rem] md:h-[12rem] w-[10rem] h-[10rem] object-cover"
            />
            <h1 className="xl:text-2xl md:text-xl text-lg font-bold">
              Login into your account
            </h1>

            {/* Login Method Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1 w-full max-w-md">
              <button
                type="button"
                onClick={switchToTraditional}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  loginMethod === 'traditional'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Icon
                  icon="material-symbols:email-outline"
                  className="inline mr-2"
                />
                Email & Password
              </button>
              <button
                type="button"
                onClick={switchToFacial}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  loginMethod === 'facial'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Icon icon="material-symbols:face" className="inline mr-2" />
                Facial Recognition
              </button>
            </div>
          </div>

          {/* Traditional Login Form */}
          {loginMethod === 'traditional' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                form.handleSubmit();
              }}
              className="flex flex-col items-start justify-center w-full xl:px-20 md:px-12 sm:px-10 px-8 xl:gap-6 gap-4"
            >
              <div className="flex flex-col w-full h-fit gap-3">
                <p className="text-base text-[#555]">Email Address</p>
                <div className="relative">
                  <form.Field name="email">
                    {(field) => (
                      <>
                        <input
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            e.preventDefault();
                            field.handleChange(e.target.value);
                          }}
                          type="email"
                          className={`w-full h-12 border rounded-lg px-4 bg-[#F1F3F6] placeholder:text-[#555] focus:outline-none ${
                            field.state.meta.errors.length > 0
                              ? 'border-red'
                              : ''
                          }`}
                          placeholder="jhondoe@gmail.com"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <span className="text-red text-sm mt-1">
                            {field.state.meta.errors[0]}
                          </span>
                        )}
                      </>
                    )}
                  </form.Field>

                  <div className="absolute top-0 right-0 w-[3rem] h-[3rem] bg-[#83b2fc] rounded-lg flex place-items-center justify-center">
                    <Icon
                      icon="ic:outline-mail"
                      width="24"
                      height="24"
                      color="white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col w-full h-fit gap-3">
                <p className="text-base text-[#555]">Password</p>
                <div className="relative">
                  <form.Field name="password">
                    {(field) => (
                      <>
                        <input
                          name={field.name}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            e.preventDefault();
                            field.handleChange(e.target.value);
                          }}
                          type="password"
                          className={`w-full h-12 border rounded-lg px-4 bg-[#F1F3F6] placeholder:text-[#555] focus:outline-none ${
                            field.state.meta.errors.length > 0
                              ? 'border-red-500'
                              : ''
                          }`}
                          placeholder="Enter your password"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <span className="text-red text-sm mt-1">
                            {field.state.meta.errors[0]}
                          </span>
                        )}
                      </>
                    )}
                  </form.Field>

                  <div className="absolute top-0 right-0 w-[3rem] h-[3rem] bg-[#83b2fc] rounded-lg flex place-items-center justify-center">
                    <Icon
                      icon="material-symbols:lock-outline"
                      width="24"
                      height="24"
                      color="white"
                    />
                  </div>
                </div>
                <a
                  href="#"
                  className="flex justify-end text-[#555] text-sm font-normal underline"
                >
                  Forget Password?
                </a>
                <button
                  className="w-full bg-[#2275FC] h-12 rounded-lg text-white mt-4"
                  type="submit"
                >
                  Login
                </button>
              </div>
            </form>
          )}

          {/* Facial Recognition Login */}
          {loginMethod === 'facial' && (
            <div className="flex flex-col items-center justify-center w-full xl:px-20 md:px-12 sm:px-10 px-8 xl:gap-6 gap-4">
              <div className="w-full max-w-md">
                <h3 className="text-lg font-semibold text-center mb-4">
                  Facial Recognition Login
                </h3>

                {/* Camera Feed */}
                <div className="relative bg-gray-100 rounded-lg overflow-hidden mb-4">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-64 object-cover"
                    style={{
                      transform: 'scaleX(-1)', // Mirror the video
                    }}
                  />
                  <canvas ref={canvasRef} style={{ display: 'none' }} />

                  {(isProcessing || isFacialProcessing) && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                        <p>Authenticating...</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-blue-800 mb-2">
                    Instructions:
                  </h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Position your face clearly in the camera</li>
                    <li>• Ensure good lighting</li>
                    <li>• Look directly at the camera</li>
                    <li>• Remove glasses or masks if possible</li>
                    <li>• Stay still during authentication</li>
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={handleFacialLogin}
                    disabled={isProcessing || isFacialProcessing}
                    className="w-full bg-[#2275FC] h-12 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isProcessing || isFacialProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Authenticating...
                      </>
                    ) : (
                      <>
                        <Icon icon="material-symbols:face" className="mr-2" />
                        Start Facial Authentication
                      </>
                    )}
                  </button>

                  <button
                    onClick={switchToTraditional}
                    className="w-full bg-gray-200 h-12 rounded-lg text-gray-700 font-medium hover:bg-gray-300 transition-colors"
                  >
                    Use Email & Password Instead
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
