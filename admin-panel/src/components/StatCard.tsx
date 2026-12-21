import { useId } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import StatusBadge from './StatusBadge';

export interface StatCardProps {
  title: string;
  value: string;
  secondaryValue?: string;
  icon: ReactNode;
  delta?: string | null;
  deltaLabel?: string;
  subtitle?: string;
  sparkline?: number[];
  badgeLabel?: string;
  headerBadge?: string;
  valueTone?: 'default' | 'warning';
  loading?: boolean;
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
  secondaryValue,
  icon,
  delta,
  deltaLabel,
  subtitle,
  sparkline,
  badgeLabel,
  headerBadge,
  valueTone = 'default',
  loading = false,
}: StatCardProps) => {
  const gradientId = useId();
  const chartData = sparkline?.map((point, index) => ({ index, value: point }));
  const isNegativeDelta = typeof delta === 'string' && delta.trim().startsWith('-');
  const trendColor = isNegativeDelta ? '#dc2626' : '#059669';

  return (
    <motion.article
      variants={cardVariants}
      whileHover={loading ? undefined : { y: -3, transition: { duration: 0.18 } }}
      className="admin-card"
      aria-busy={loading}
      style={{
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '12px',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <span style={{ color: 'var(--text-muted)', flexShrink: 0, display: 'flex' }}>{icon}</span>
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
        </div>
        {headerBadge && !loading && <StatusBadge label={headerBadge} variant="warning" />}
      </div>

      {loading ? (
        <>
          <span className="skeleton-bar" aria-hidden="true" style={{ width: '58%', height: '24px' }} />
          <span className="skeleton-bar" aria-hidden="true" style={{ width: '74%', height: '13px' }} />
        </>
      ) : (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '6px',
              flexWrap: 'wrap',
              fontSize: 'clamp(1.25rem, 1.8vw, 1.65rem)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: valueTone === 'warning' ? '#d97706' : 'var(--text-primary)',
              lineHeight: 1.15,
              wordBreak: 'break-word',
            }}
          >
            <span>{value}</span>
            {secondaryValue && (
              <span
                style={{
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                }}
              >
                {secondaryValue}
              </span>
            )}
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
            ) : subtitle && !delta ? (
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{subtitle}</span>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                {delta ? (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: trendColor,
                    }}
                  >
                    {isNegativeDelta ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
                    {delta}
                  </span>
                ) : (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>—</span>
                )}
                {deltaLabel && (
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {deltaLabel}
                  </span>
                )}
              </div>
            )}

            {chartData && chartData.length > 0 && (
              <div style={{ width: '68px', height: '26px', flexShrink: 0 }} aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={trendColor} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={trendColor} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke={trendColor}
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
        </>
      )}
    </motion.article>
  );
};

export default StatCard;
