import { useId } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import StatusBadge from './StatusBadge';

export interface StatCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  delta?: string;
  deltaLabel?: string;
  sparkline?: number[];
  badgeLabel?: string;
  valueTone?: 'default' | 'warning';
}

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const StatCard = ({
  title,
  value,
  icon,
  delta,
  deltaLabel,
  sparkline,
  badgeLabel,
  valueTone = 'default',
}: StatCardProps) => {
  const gradientId = useId();
  const chartData = sparkline?.map((point, index) => ({ index, value: point }));

  return (
    <motion.article
      variants={cardVariants}
      whileHover={{ y: -3, transition: { duration: 0.18 } }}
      className="admin-card"
      style={{
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '12px',
        minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <span
          style={{
            fontSize: '0.84rem',
            fontWeight: 500,
            color: 'var(--text-secondary)',
            lineHeight: 1.3,
          }}
        >
          {title}
        </span>
        <span style={{ color: 'var(--text-muted)', flexShrink: 0, display: 'flex' }}>{icon}</span>
      </div>

      <div
        style={{
          fontSize: 'clamp(1.25rem, 1.8vw, 1.65rem)',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: valueTone === 'warning' ? '#d97706' : 'var(--text-primary)',
          lineHeight: 1.15,
          wordBreak: 'break-word',
        }}
      >
        {value}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '10px',
          minHeight: '28px',
        }}
      >
        {badgeLabel ? (
          <StatusBadge label={badgeLabel} variant="warning" />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
            {delta && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#059669',
                }}
              >
                <TrendingUp size={13} />
                {delta}
              </span>
            )}
            {deltaLabel && (
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{deltaLabel}</span>
            )}
          </div>
        )}

        {chartData && chartData.length > 0 && (
          <div style={{ width: '68px', height: '26px', flexShrink: 0 }} aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  isAnimationActive={true}
                  animationDuration={900}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </motion.article>
  );
};

export default StatCard;

