export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
export const TIMEOUT = 10000;

export const ROUTES = {
  DASHBOARD: '/dashboard',
  PAYMENT_REQUESTS: '/payment-requests',
  REFERRAL_ACTIVITIES: '/referral-activities',
  UPLOAD_PLACE: '/upload',
  PROFILE: '/profile',
  USER_PROFILE: '/users/:userId',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
};

export const COLORS = {
  primary: '#1e293b',
  primaryHover: '#0f172a',
  sidebarBg: '#15202e',
  sidebarActive: 'rgba(255, 255, 255, 0.12)',
  textDark: '#0f172a',
  textLight: '#64748b',
  border: '#e2e8f0',
  background: '#f3f5f8',
  white: '#ffffff',
  accent: '#0ea5e9',
  secondaryAccent: '#7c3aed',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
};
