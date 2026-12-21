import type { BadgeVariant } from './types';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const VARIANT_STYLES: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  success: { bg: '#ecfdf5', text: '#059669', border: '#a7f3d0' },
  warning: { bg: '#fef3c7', text: '#d97706', border: '#fde68a' },
  danger: { bg: '#fee2e2', text: '#dc2626', border: '#fecaca' },
  info: { bg: '#e0f2fe', text: '#0284c7', border: '#bae6fd' },
  neutral: { bg: '#f1f5f9', text: '#475569', border: '#e2e8f0' },
};

const STATUS_TO_VARIANT: Record<string, BadgeVariant> = {
  active: 'success',
  approved: 'success',
  completed: 'success',
  processed: 'success',
  'high performer': 'success',
  'active partner': 'info',
  'new member': 'neutral',
  pending: 'warning',
  'action required': 'warning',
  'needs review': 'warning',
  suspended: 'danger',
  deleted: 'danger',
  rejected: 'danger',
  'ban/suspend': 'danger',
};

const StatusBadge = ({ label, variant }: StatusBadgeProps) => {
  const resolvedVariant = variant ?? STATUS_TO_VARIANT[label.toLowerCase()] ?? 'neutral';
  const palette = VARIANT_STYLES[resolvedVariant];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px 10px',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: 600,
        lineHeight: 1.4,
        backgroundColor: palette.bg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  );
};

export default StatusBadge;
