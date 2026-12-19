export const AVATAR_PALETTE = ['#0ea5e9', '#6366f1', '#10b981', '#f59e0b', '#ec4899'];

export const getInitials = (name: string): string =>
  (name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

export const formatInr = (amount: number): string =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

