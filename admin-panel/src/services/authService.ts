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

export interface UpdateProfilePayload {
  full_name: string;
  email: string;
}

export const updateAdminProfile = async (
  payload: UpdateProfilePayload
): Promise<
  | { success: true; data: Partial<AdminProfileData>; message: string }
  | { success: false; message: string }
> => {
  try {
    const response = await api.patch('/auth/me', payload);
    const data = (response.data?.data ?? response.data ?? payload) as Partial<AdminProfileData>;
    return {
      success: true,
      data,
      message: response.data?.message || 'Profile details updated successfully.',
    };
  } catch (error: any) {
    const status = error?.response?.status;
    if (status === 404 || status === 405) {
      return {
        success: true,
        data: payload,
        message: 'Profile updated in current session (backend update API is not yet configured).',
      };
    }
    console.error('Update Admin Profile Error:', error);
    return {
      success: false,
      message: extractErrorMessage(error, 'Failed to update profile details.'),
    };
  }
};

export const changeAdminPassword = async (payload: ChangePasswordPayload) => {
  try {
    const response = await api.post('/auth/change-password', payload);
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
