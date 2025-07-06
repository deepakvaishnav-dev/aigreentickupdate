import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Eye,
  EyeOff,
  Loader2,
  X,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { loginUser } from '@/redux/authSlice';
import { LoginRequest } from '../types/auth';
import { useNavigate } from 'react-router-dom';

// Import shadcn components
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';

// Validation schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// Toast Component
interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-blue-500" />;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'error':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg max-w-sm ${getBgColor()}`}
      >
        {getIcon()}
        <p className="text-sm font-medium text-gray-800 flex-1">{message}</p>
        <Button
          variant="ghost"
          size="sm"
          className="h-auto p-1 hover:bg-transparent"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const dispatch = useAppDispatch();
  const { isLoading, error, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );
  const navigate = useNavigate();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

 



  useEffect(() => {
    if (isAuthenticated) {
      setToast({
        message: 'Login successful! Redirecting to dashboard...',
        type: 'success',
      });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    }
  }, [isAuthenticated, navigate]);


  useEffect(() => {
    if (error) {
      setToast({ message: error, type: 'error' });
    }
  }, [error]);

  const onSubmit = async (data: LoginFormData) => {
    try {
      setToast({ message: 'Signing in...', type: 'info' });
      await dispatch(loginUser(data as LoginRequest))
        .unwrap()
        .then(() => {
          navigate('/dashboard');
        });
    } catch (error: any) {
    t
      console.error('Login failed:', error);
      setToast({
        message: error?.message || 'Login failed. Please try again.',
        type: 'error',
      });
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSocialLogin = (provider: string) => {
    setToast({ message: `${provider} login coming soon!`, type: 'info' });
    console.log(`Login with ${provider}`);
  };

  const closeToast = () => {
    setToast(null);
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
     
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}

    
      <div className="hidden lg:flex lg:w-1/2 bg-white p-12 flex-col justify-center">
        <div className="max-w-md">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">
            Everything you need to grow your business on{' '}
            <span className="text-green-600">WhatsApp</span>
          </h1>

          <div className="space-y-4 text-gray-600">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                <svg
                  className="w-3 h-3 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span>Targeted Campaigns to deliver personalized offers</span>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                <svg
                  className="w-3 h-3 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span>Pre-built templates to send updates & reminders</span>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                <svg
                  className="w-3 h-3 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span>24x7 instant engagement with no-code chatbots</span>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                <svg
                  className="w-3 h-3 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span>Powerful automations to resolve issues faster</span>
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                <svg
                  className="w-3 h-3 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <span>
                Integrations to bring in context from Zoho, Shopify, etc.
              </span>
            </div>
          </div>

          <div className="mt-12">
            <p className="text-sm text-gray-500 mb-6">
              Trusted by 8000+ customers across 52 countries
            </p>
            <div className="flex items-center space-x-8 opacity-60">
              <div className="text-2xl font-bold text-gray-800">gojek</div>
              <div className="text-2xl font-bold text-gray-800">dukaan</div>
              <div className="text-2xl font-bold text-gray-800">TikTok</div>
              <div className="text-2xl font-bold text-gray-800">WeLend</div>
              <div className="text-2xl font-bold text-gray-800">△</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Log in to your account
            </h2>
            <p className="text-gray-600">
              Welcome back! Select a method to sign in
            </p>
          </div>

          {/* Social Login Buttons */}
          <div className="space-y-3 mb-6">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => handleSocialLogin('Google')}
              disabled={isLoading}
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Google
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => handleSocialLogin('Facebook')}
              disabled={isLoading}
            >
              <svg className="w-5 h-5 mr-3" fill="#1877F2" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Facebook
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => handleSocialLogin('Shopify')}
              disabled={isLoading}
            >
              <svg className="w-5 h-5 mr-3" fill="#95BF47" viewBox="0 0 24 24">
                <path d="M15.337 2.145c-.223-.053-.47-.053-.732-.053-.019 0-.037.002-.056.002-.225-1.125-1.098-1.653-1.098-1.653s-.56.338-1.228 1.336c-.223.333-.466.708-.708 1.125-.657-.19-1.406-.285-2.22-.285-2.22 0-4.125 1.125-4.125 4.5 0 .333.019.653.056.958C2.782 8.625 1.5 9.75 1.5 11.25c0 1.125.563 2.063 1.406 2.625-.019.188-.028.375-.028.563 0 3.375 2.625 6.563 6.75 6.563 3.375 0 6.188-2.25 6.188-5.063 0-.563-.094-1.125-.281-1.625 1.125-.563 1.875-1.688 1.875-2.938 0-1.688-1.125-3.188-2.813-3.75-.028-.375-.094-.75-.188-1.125-.281-1.125-.937-2.25-1.937-2.25-.084 0-.169.008-.253.02zm-1.799 15.105c-2.531 0-4.594-1.688-4.594-3.75 0-.375.075-.75.188-1.125.75.375 1.594.563 2.531.563 1.125 0 2.156-.281 3.063-.75.188.375.281.75.281 1.125 0 2.063-1.125 3.938-3.469 3.938zm5.25-8.25c0 .938-.469 1.781-1.219 2.25-.094-.375-.25-.75-.469-1.125.75-.375 1.313-.938 1.688-1.594V9.75c0 .375-.094.75-.188 1.125.094.375.188.75.188 1.125zm-8.25-3.75c0-1.125.563-2.063 1.406-2.625-.019.188-.028.375-.028.563 0 .938.188 1.781.469 2.625-.75.375-1.313.938-1.688 1.594-.094-.375-.188-.75-.188-1.125.019-.338.019-.675.019-1.013zm6.75 0c0 .375-.094.75-.188 1.125-.375-.656-.938-1.219-1.688-1.594.281-.844.469-1.688.469-2.625 0-.188-.009-.375-.028-.563.844.563 1.406 1.5 1.406 2.625.019.338.019.675.019 1.013z" />
              </svg>
              Shopify
            </Button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">
                or Continue with email
              </span>
            </div>
          </div>

          {/* Email Form */}
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>* Business Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>* Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Enter your password"
                          {...field}
                          disabled={isLoading}
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={togglePasswordVisibility}
                          disabled={isLoading}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox id="remember" />
                  <label
                    htmlFor="remember"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Remember me
                  </label>
                </div>
                <Button
                  variant="link"
                  className="px-0 text-green-600 hover:text-green-500"
                  onClick={(e) => {
                    e.preventDefault();
                    setToast({
                      message: 'Password reset functionality coming soon!',
                      type: 'info',
                    });
                  }}
                >
                  Forgot password?
                </Button>
              </div>

              <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Login'
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Button
                variant="link"
                className="px-0 text-green-600 hover:text-green-500 font-medium"
                onClick={() =>
                  setToast({
                    message: 'Sign up functionality coming soon!',
                    type: 'info',
                  })
                }
              >
                Sign up
              </Button>
            </p>
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500">
              © Wati 2025. All rights reserved
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
