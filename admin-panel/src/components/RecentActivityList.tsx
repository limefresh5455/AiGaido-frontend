import { motion } from 'framer-motion';
import { Bell, Clock, ShieldAlert, UserCheck } from 'lucide-react';
import SectionCard from './SectionCard';
import StatusBadge from './StatusBadge';
import type { RecentActivityItem } from '../data/dashboardData';

interface RecentActivityListProps {
  items: RecentActivityItem[];
}

const getActivityIcon = (status: RecentActivityItem['status']) => {
  switch (status) {
    case 'Flagged':
      return <ShieldAlert size={15} />;
    case 'Ban/Suspend':
      return <Bell size={15} />;
    default:
      return <UserCheck size={15} />;
  }
};

const RecentActivityList = ({ items }: RecentActivityListProps) => {
  return (
    <SectionCard title="Recent Activity" delay={0.18}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.2 + idx * 0.05 }}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '10px 12px',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid #f1f5f9',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: `${item.avatarColor}18`,
                color: item.avatarColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '2px',
              }}
            >
              {getActivityIcon(item.status)}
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
                  {item.name}
                </span>
                <StatusBadge label={item.status} />
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.35,
                }}
              >
                <Clock size={12} style={{ flexShrink: 0 }} />
                <span>{item.description}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </SectionCard>
  );
};

export default RecentActivityList;

