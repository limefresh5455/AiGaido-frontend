import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, CreditCard, ShieldAlert, UserCheck } from 'lucide-react';
import SectionCard from './SectionCard';
import StatusBadge from './StatusBadge';
import type { AdminRecentActivityItem } from '../services/dashboardService';
import { formatDateTimeOrDash } from '../utils/formatters';

interface RecentActivityListProps {
  items: AdminRecentActivityItem[];
  loading?: boolean;
}

const getActivityStyle = (type: string) => {
  const normalized = type.toLowerCase();
  if (normalized.includes('suspend') || normalized.includes('reject')) {
    return { color: '#ef4444', icon: <ShieldAlert size={15} />, variant: 'danger' as const };
  }
  if (normalized.includes('payment') || normalized.includes('withdraw')) {
    return { color: '#f59e0b', icon: <CreditCard size={15} />, variant: 'warning' as const };
  }
  return { color: '#0ea5e9', icon: <UserCheck size={15} />, variant: 'info' as const };
};

const formatTypeLabel = (type: string) =>
  type
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

const RecentActivityList = ({ items, loading = false }: RecentActivityListProps) => {
  const navigate = useNavigate();

  return (
    <SectionCard title="Recent Activity" delay={0.18}>
      {loading ? (
        <div aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Array.from({ length: 4 }, (_, idx) => (
            <div
              key={`act-skel-${idx}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 12px',
                borderRadius: '10px',
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid #f1f5f9',
              }}
            >
              <span className="skeleton-pill" aria-hidden="true" style={{ width: '32px', height: '32px', flexShrink: 0 }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span className="skeleton-bar" aria-hidden="true" style={{ width: '55%', height: '13px' }} />
                <span className="skeleton-bar" aria-hidden="true" style={{ width: '85%', height: '11px' }} />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div
          style={{
            padding: '28px 12px',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.88rem',
          }}
        >
          No recent activity recorded.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {items.slice(0, 4).map((item, idx) => {
            const visual = getActivityStyle(item.type);
            return (
              <motion.div
                key={`${item.user_id}-${item.timestamp}-${idx}`}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.04 * idx }}
                onClick={() => navigate(`/users/${item.user_id}`)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid #f1f5f9',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: `${visual.color}18`,
                    color: visual.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  {visual.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      flexWrap: 'wrap',
                      marginBottom: '4px',
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {item.user_name}
                    </span>
                    <StatusBadge label={formatTypeLabel(item.type)} variant={visual.variant} />
                  </div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.35,
                      marginBottom: '4px',
                    }}
                  >
                    {item.description}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '0.74rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <Clock size={11} style={{ flexShrink: 0 }} />
                    <span>{formatDateTimeOrDash(item.timestamp)}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
};

export default RecentActivityList;
