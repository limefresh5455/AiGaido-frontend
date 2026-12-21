import api from './api';

export interface AdminActivityPoint {
  date: string;
  active_users: number;
  new_registrations: number;
}

export interface AdminRecentActivityItem {
  type: string;
  user_id: number;
  user_name: string;
  description: string;
  timestamp: string;
}

export interface AdminDashboardData {
  total_users: number;
  total_users_growth_pct: number | null;
  dau: number;
  mau: number;
  total_revenue_inr: number;
  revenue_growth_pct: number | null;
  pending_payment_requests: number;
  activity_series: AdminActivityPoint[];
  recent_activity: AdminRecentActivityItem[];
}

export type AdminUserStatusFilter = 'all' | 'active' | 'suspended';

export interface AdminUserListItem {
  id: number;
  full_name: string;
  email: string;
  status: string;
  last_login_at: string | null;
  created_at: string;
  credits: number;
  wallet_balance: number;
}

export interface AdminUserActivityItem {
  type: string;
  description: string;
  timestamp: string;
}

export interface AdminUserProfileData {
  id: number;
  full_name: string;
  email: string;
  status: string;
  created_at: string;
  last_login_at: string | null;
  location_address: string | null;
  suspended_at: string | null;
  suspension_reason: string | null;
  places_visited_count: number;
  saved_places_count: number;
  total_spent_inr: number;
  credits: number;
  wallet_balance: number;
  recent_activity: AdminUserActivityItem[];
}

export interface AdminUserStatusActionResponse {
  id: number;
  full_name: string;
  email: string;
  status: string;
  suspended_at: string | null;
  suspension_reason: string | null;
  message: string;
}

const getErrorMessage = (error: any, fallback: string): string => {
  const detail = error?.response?.data?.detail;
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    return detail.map((d: any) => d.msg || d.message).filter(Boolean).join(', ') || fallback;
  }
  return error?.response?.data?.message || fallback;
};

export const getAdminDashboard = async (
  days: number = 30
): Promise<{ success: true; data: AdminDashboardData } | { success: false; message: string }> => {
  try {
    const response = await api.get<AdminDashboardData>('/admin/dashboard', {
      params: { days },
    });
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error('Fetch Admin Dashboard Error:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to load dashboard data.') };
  }
};

export const getAdminUsers = async (params: {
  search?: string;
  status?: AdminUserStatusFilter;
  limit?: number;
  offset?: number;
}): Promise<
  | { success: true; data: AdminUserListItem[]; total: number }
  | { success: false; data: AdminUserListItem[]; total: number; message: string }
> => {
  try {
    const response = await api.get<{ data: AdminUserListItem[]; total: number }>('/admin/users', {
      params: {
        search: params.search ?? '',
        status: params.status ?? 'all',
        limit: params.limit ?? 20,
        offset: params.offset ?? 0,
      },
    });
    return {
      success: true,
      data: response.data.data || [],
      total: response.data.total ?? 0,
    };
  } catch (error: any) {
    console.error('Fetch Admin Users Error:', error);
    return {
      success: false,
      data: [],
      total: 0,
      message: getErrorMessage(error, 'Failed to load users.'),
    };
  }
};

export const getAdminUserProfile = async (
  userId: string | number
): Promise<{ success: true; data: AdminUserProfileData } | { success: false; message: string }> => {
  try {
    const response = await api.get<AdminUserProfileData>(`/admin/users/${userId}`);
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error('Fetch User Profile Error:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to load user profile.') };
  }
};

export const suspendAdminUser = async (
  userId: string | number,
  reason?: string
): Promise<
  { success: true; data: AdminUserStatusActionResponse } | { success: false; message: string }
> => {
  try {
    const body = reason?.trim() ? { reason: reason.trim() } : {};
    const response = await api.post<AdminUserStatusActionResponse>(
      `/admin/users/${userId}/suspend`,
      body
    );
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error('Suspend User Error:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to suspend user.') };
  }
};

export const restoreAdminUser = async (
  userId: string | number
): Promise<
  { success: true; data: AdminUserStatusActionResponse } | { success: false; message: string }
> => {
  try {
    const response = await api.post<AdminUserStatusActionResponse>(
      `/admin/users/${userId}/restore`
    );
    return { success: true, data: response.data };
  } catch (error: any) {
    console.error('Restore User Error:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to restore user.') };
  }
};

