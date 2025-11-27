import apiClient from './axios';

// Types
export interface SignupPayload {
  email: string;
  password: string;
  name: string;
}

export interface SignupResponse {
  message: string;
  user: {
    id: number;
    email: string;
    name: string;
    emailVerified: boolean;
    otpExpiresAt: string;
    refreshToken: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    email: string;
    name: string;
    emailVerified: boolean;
    otpExpiresAt: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

export interface VerifyOTPResponse {
  message: string;
  user: {
    id: number;
    email: string;
    name: string;
    emailVerified: boolean;
    otpExpiresAt: string | null;
    refreshToken: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

// Auth API functions
export const authAPI = {
  // Signup
  signup: async (payload: SignupPayload): Promise<SignupResponse> => {
    const response = await apiClient.post<SignupResponse>('/auth/signup', payload);
    return response.data;
  },

  // Login
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', payload);
    
    // Store tokens if they exist in response
    if (response.data.accessToken && typeof window !== 'undefined') {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    if (response.data.refreshToken && typeof window !== 'undefined') {
      localStorage.setItem('refreshToken', response.data.refreshToken);
    }
    
    return response.data;
  },

  // Logout
  logout: async (): Promise<void> => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  },

  // Verify OTP
  verifyOTP: async (email: string, otp: string): Promise<VerifyOTPResponse> => {
    const response = await apiClient.post<VerifyOTPResponse>('/auth/verify-email', { email, otp });
    return response.data;
  },

  // Resend OTP
  resendOTP: async (email: string): Promise<any> => {
    const response = await apiClient.post('/auth/resend-otp', { email });
    return response.data;
  },

  // Forgot Password
  forgotPassword: async (email: string): Promise<any> => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Reset Password
  resetPassword: async (email: string, token: string, newPassword: string): Promise<any> => {
    const response = await apiClient.post('/auth/reset-password', {
      email,
      resetToken: token,
      newPassword,
    });
    return response.data;
  },
};

