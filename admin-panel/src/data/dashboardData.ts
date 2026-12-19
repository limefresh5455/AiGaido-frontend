export type TimeRangeKey = '7d' | '30d' | '90d';

export type UserStatus = 'Active' | 'Flagged' | 'Suspended';

export interface DashboardStatItem {
  id: string;
  title: string;
  value: string;
  iconName: 'users' | 'activeUsers' | 'revenue' | 'moderation';
  delta?: string;
  deltaLabel?: string;
  sparkline?: number[];
  badgeLabel?: string;
  valueTone?: 'default' | 'warning';
}

export interface GrowthPoint {
  date: string;
  dau: number;
  registrations: number;
}

export interface RecentActivityItem {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Flagged' | 'Ban/Suspend';
  avatarColor: string;
}

export interface UserActivityLog {
  id: string;
  action: string;
  detail: string;
  time: string;
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  role: 'Pro' | 'Free' | 'Enterprise';
  status: UserStatus;
  lastLogin: string;
  avatarBg: string;
  phone: string;
  location: string;
  joinedAt: string;
  referralCode: string;
  placesVisited: number;
  savedPlaces: number;
  totalSpent: string;
  credits: number;
  device: string;
  recentLogs: UserActivityLog[];
}

export const DASHBOARD_STATS: DashboardStatItem[] = [
  {
    id: 'total-users',
    title: 'Total Users',
    value: '142,850',
    iconName: 'users',
    delta: '+12.4%',
    deltaLabel: 'vs last month',
    sparkline: [32, 38, 35, 44, 41, 52, 61],
  },
  {
    id: 'active-users',
    title: 'Active Users (DAU/MAU)',
    value: '28,410 / 89,200',
    iconName: 'activeUsers',
    delta: '+8.2%',
    sparkline: [45, 49, 44, 53, 58, 56, 67],
  },
  {
    id: 'total-revenue',
    title: 'Total Revenue',
    value: '$48,230.50',
    iconName: 'revenue',
    delta: '+15.1%',
    sparkline: [28, 34, 39, 36, 48, 53, 64],
  },
  {
    id: 'pending-moderation',
    title: 'Pending Moderation',
    value: '34 Items',
    iconName: 'moderation',
    badgeLabel: 'Action Required',
    valueTone: 'warning',
  },
];

export const ACTIVITY_GROWTH_DATA: Record<TimeRangeKey, GrowthPoint[]> = {
  '7d': [
    { date: '13 Nov', dau: 12400, registrations: 6800 },
    { date: '14 Nov', dau: 13100, registrations: 7200 },
    { date: '15 Nov', dau: 11800, registrations: 6400 },
    { date: '16 Nov', dau: 14900, registrations: 8900 },
    { date: '17 Nov', dau: 15600, registrations: 9400 },
    { date: '18 Nov', dau: 16200, registrations: 9800 },
    { date: '19 Nov', dau: 17800, registrations: 10900 },
  ],
  '30d': [
    { date: '1 Nov', dau: 4200, registrations: 2100 },
    { date: '5 Nov', dau: 7600, registrations: 4300 },
    { date: '10 Nov', dau: 6400, registrations: 2800 },
    { date: '13 Nov', dau: 11200, registrations: 6900 },
    { date: '16 Nov', dau: 8100, registrations: 4600 },
    { date: '20 Nov', dau: 16100, registrations: 10800 },
    { date: '23 Nov', dau: 11400, registrations: 7100 },
    { date: '26 Nov', dau: 15400, registrations: 9900 },
    { date: '30 Nov', dau: 18100, registrations: 11200 },
  ],
  '90d': [
    { date: 'Sep W1', dau: 8200, registrations: 4100 },
    { date: 'Sep W3', dau: 9600, registrations: 5300 },
    { date: 'Oct W1', dau: 11400, registrations: 6200 },
    { date: 'Oct W3', dau: 10900, registrations: 5900 },
    { date: 'Nov W1', dau: 14200, registrations: 8400 },
    { date: 'Nov W3', dau: 16700, registrations: 9800 },
    { date: 'Nov W4', dau: 18100, registrations: 11200 },
  ],
};

export const RECENT_ACTIVITY_ITEMS: RecentActivityItem[] = [
  {
    id: 'act-1',
    name: 'Alex Rivera',
    description: 'Payment verification #9401 completed',
    status: 'Active',
    avatarColor: '#0ea5e9',
  },
  {
    id: 'act-2',
    name: 'Sarah Chen',
    description: 'Rate threshold warning on Gateway 2',
    status: 'Flagged',
    avatarColor: '#f59e0b',
  },
  {
    id: 'act-3',
    name: 'Marcus Vance',
    description: 'Reviewed by auto-moderator check',
    status: 'Active',
    avatarColor: '#10b981',
  },
  {
    id: 'act-4',
    name: 'Elena Rostova',
    description: 'Account access restricted by admin',
    status: 'Ban/Suspend',
    avatarColor: '#ef4444',
  },
];

export const INITIAL_DASHBOARD_USERS: DashboardUser[] = [
  {
    id: 'usr-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@gmail.com',
    role: 'Pro',
    status: 'Active',
    lastLogin: 'Jan 15, 2025 18:22 PM',
    avatarBg: '#0ea5e9',
    phone: '+91 98201 44210',
    location: 'Mumbai, India',
    joinedAt: 'Aug 12, 2024',
    referralCode: 'ALEX2025',
    placesVisited: 42,
    savedPlaces: 18,
    totalSpent: '₹2,490',
    credits: 320,
    device: 'iPhone 15 Pro • iOS 18.1',
    recentLogs: [
      { id: 'l1', action: 'Unlocked place details', detail: 'Marine Drive Heritage Walk', time: '2 hours ago' },
      { id: 'l2', action: 'Renewed Pro plan', detail: 'UPI AutoPay • ₹499', time: '3 days ago' },
      { id: 'l3', action: 'Referred new user', detail: 'Earned +50 referral credits', time: '1 week ago' },
    ],
  },
  {
    id: 'usr-2',
    name: 'Sarah Chen',
    email: 'sarahchen@gmail.com',
    role: 'Free',
    status: 'Flagged',
    lastLogin: 'Jan 18, 2025 1:42 PM',
    avatarBg: '#f59e0b',
    phone: '+91 98711 23094',
    location: 'Bengaluru, India',
    joinedAt: 'Oct 04, 2024',
    referralCode: 'SARAH88',
    placesVisited: 14,
    savedPlaces: 9,
    totalSpent: '₹0',
    credits: 60,
    device: 'Pixel 8 • Android 15',
    recentLogs: [
      { id: 'l4', action: 'Rate limit warning', detail: 'Rapid API requests on Discovery', time: '5 hours ago' },
      { id: 'l5', action: 'Saved place', detail: 'Cubbon Park Botanical Trail', time: '2 days ago' },
    ],
  },
  {
    id: 'usr-3',
    name: 'Marcus Vance',
    email: 'marcus.vance@gmail.com',
    role: 'Enterprise',
    status: 'Active',
    lastLogin: 'Jan 23, 2025 8:47 PM',
    avatarBg: '#6366f1',
    phone: '+91 99102 77812',
    location: 'New Delhi, India',
    joinedAt: 'May 19, 2024',
    referralCode: 'MVANCEPRO',
    placesVisited: 96,
    savedPlaces: 41,
    totalSpent: '₹12,990',
    credits: 1240,
    device: 'Samsung Galaxy S24 • Android 15',
    recentLogs: [
      { id: 'l6', action: 'Verified check-in', detail: 'Humayun Tomb Complex', time: '1 day ago' },
      { id: 'l7', action: 'Team seat added', detail: 'Enterprise workspace updated', time: '5 days ago' },
    ],
  },
  {
    id: 'usr-4',
    name: 'Elena Rostova',
    email: 'elena.rostova@gmail.com',
    role: 'Pro',
    status: 'Suspended',
    lastLogin: 'Jan 27, 2025 12:13 PM',
    avatarBg: '#ec4899',
    phone: '+91 97650 31029',
    location: 'Pune, India',
    joinedAt: 'Nov 22, 2024',
    referralCode: 'ELENA50',
    placesVisited: 23,
    savedPlaces: 11,
    totalSpent: '₹999',
    credits: 0,
    device: 'iPhone 14 • iOS 17.6',
    recentLogs: [
      { id: 'l8', action: 'Account suspended', detail: 'Manual moderation review #412', time: '2 days ago' },
      { id: 'l9', action: 'Withdrawal rejected', detail: 'Duplicate referral verification', time: '3 days ago' },
    ],
  },
];

