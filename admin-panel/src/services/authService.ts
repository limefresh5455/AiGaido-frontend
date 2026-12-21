import api from './api';

export interface AdminProfileData {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  email_verified: boolean;
  created_at: string;
  updated_at?: string | null;
  credits?: number;
  role?: string;
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
  confirm_new_password: string;
}

export interface UpdateProfilePayload {
  full_name: string;
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  email: string;
  otp_expires_in_seconds: number;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  new_password: string;
  confirm_password: string;
}

interface AdminProfileUpdateApiResponse {
  id: number;
  full_name: string;
  email: string;
  updated_at?: string | null;
  password_changed?: boolean;
  access_token?: string | null;
  token_type?: string | null;
  message: string;
}

const extractErrorMessage = (error: any, fallback: string): string => {
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) {
    return detail.map((d: any) => d.msg || d.message).filter(Boolean).join(', ') || fallback;
  }
  if (typeof detail === 'string' && detail.trim()) {
    return detail;
  }
  return error?.response?.data?.message || fallback;
};

export const loginUser = async (
  credentials: any
): Promise<{ success: true; data: any } | { success: false; message: string }> => {
  try {
    const response = await api.post('/auth/login', credentials);
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error('Login Error:', error);
    return { success: false, message: extractErrorMessage(error, 'Login failed.') };
  }
};

export const getAdminProfile = async (): Promise<
  { success: true; data: AdminProfileData } | { success: false; data: null; message: string }
> => {
  try {
    const response = await api.get('/auth/me');
    const data = (response.data?.data ?? response.data) as AdminProfileData;
    return { success: true, data };
  } catch (error: any) {
    console.error('Fetch Admin Profile Error:', error);
    return {
      success: false,
      message: extractErrorMessage(error, 'Failed to load admin profile.'),
      data: null,
    };
  }
};

export const updateAdminProfile = async (
  payload: UpdateProfilePayload
): Promise<
  | { success: true; data: Partial<AdminProfileData>; message: string }
  | { success: false; message: string }
> => {
  try {
    const response = await api.patch<AdminProfileUpdateApiResponse>('/admin/profile', payload);
    if (response.data?.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return {
      success: true,
      data: {
        id: response.data.id,
        full_name: response.data.full_name,
        email: response.data.email,
      },
      message: response.data?.message || 'Profile details updated successfully.',
    };
  } catch (error: any) {
    console.error('Update Admin Profile Error:', error);
    return {
      success: false,
      message: extractErrorMessage(error, 'Failed to update profile details.'),
    };
  }
};

export const changeAdminPassword = async (payload: ChangePasswordPayload) => {
  try {
    const response = await api.patch<AdminProfileUpdateApiResponse>('/admin/profile', {
      current_password: payload.old_password,
      new_password: payload.new_password,
      confirm_new_password: payload.confirm_new_password,
    });
    localStorage.removeItem('token');
    return {
      success: true,
      message: response.data?.message || 'Password updated successfully.',
    };
  } catch (error: any) {
    console.error('Change Password Error:', error);
    return {
      success: false,
      message: extractErrorMessage(error, 'Failed to change password.'),
    };
  }
};

export const forgotPassword = async (
  email: string
): Promise<
  { success: true; data: ForgotPasswordResponse } | { success: false; message: string }
> => {
  try {
    const response = await api.post<ForgotPasswordResponse>('/auth/forgot-password', { email });
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error('Forgot Password Error:', error);
    return {
      success: false,
      message: extractErrorMessage(error, 'Failed to send password reset OTP.'),
    };
  }
};

export const resetPassword = async (
  payload: ResetPasswordPayload
): Promise<{ success: true; message: string } | { success: false; message: string }> => {
  try {
    const response = await api.post<{ message: string }>('/auth/reset-password', payload);
    return {
      success: true,
      message: response.data?.message || 'Password reset successfully.',
    };
  } catch (error: any) {
    console.error('Reset Password Error:', error);
    return {
      success: false,
      message: extractErrorMessage(error, 'Failed to reset password.'),
    };
  }
};
