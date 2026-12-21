import { useId } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import SectionCard from './SectionCard';
import type { AdminActivityPoint } from '../services/dashboardService';

interface ActivityGrowthChartProps {
  series: AdminActivityPoint[];
  days: number;
  onDaysChange: (days: number) => void;
  loading?: boolean;
}

const DAY_OPTIONS = [
  { value: 7, label: 'Last 7 Days' },
  { value: 30, label: 'Last 30 Days' },
  { value: 90, label: 'Last 90 Days' },
];

const formatAxisNumber = (value: number) => {
  if (value === 0) return '0';
  return value >= 1000 ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : String(value);
};

const ActivityGrowthChart = ({
  series,
  days,
  onDaysChange,
  loading = false,
}: ActivityGrowthChartProps) => {
  const dauGradId = useId();
  const regGradId = useId();
  const activeLabel = DAY_OPTIONS.find((opt) => opt.value === days)?.label ?? `Last ${days} Days`;

  return (
    <SectionCard
      title={`User Activity & Growth (${activeLabel})`}
      delay={0.14}
      action={
        <select
          aria-label="Select activity timeframe"
          value={days}
          onChange={(e) => onDaysChange(Number(e.target.value))}
          className="filter-select"
          style={{ padding: '6px 12px', boxShadow: 'none' }}
        >
          {DAY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      }
    >
      {loading ? (
        <div
          aria-busy="true"
          style={{
            height: '296px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '14px',
            paddingTop: '10px',
          }}
        >
          <span className="skeleton-bar" aria-hidden="true" style={{ width: '100%', height: '220px', borderRadius: '12px' }} />
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
            <span className="skeleton-bar" aria-hidden="true" style={{ width: '120px', height: '12px' }} />
            <span className="skeleton-bar" aria-hidden="true" style={{ width: '120px', height: '12px' }} />
          </div>
        </div>
      ) : series.length === 0 ? (
        <div
          style={{
            height: '296px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
          }}
        >
          No activity data available for this timeframe.
        </div>
      ) : (
        <>
          <div style={{ width: '100%', height: '270px', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 10, right: 12, left: -14, bottom: 4 }}>
                <defs>
                  <linearGradient id={dauGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id={regGradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatAxisNumber}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
                    fontSize: '0.82rem',
                  }}
                  formatter={(value, name) => [
                    Number(value ?? 0).toLocaleString('en-IN'),
                    name === 'active_users' ? 'Daily Active Users' : 'New Registrations',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="active_users"
                  name="active_users"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  fill={`url(#${dauGradId})`}
                  activeDot={{ r: 5, fill: '#0ea5e9', stroke: '#ffffff', strokeWidth: 2 }}
                  animationDuration={800}
                />
                <Area
                  type="monotone"
                  dataKey="new_registrations"
                  name="new_registrations"
                  stroke="#7c3aed"
                  strokeWidth={2.5}
                  fill={`url(#${regGradId})`}
                  activeDot={{ r: 5, fill: '#7c3aed', stroke: '#ffffff', strokeWidth: 2 }}
                  animationDuration={950}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px',
              marginTop: '12px',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <span
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#0ea5e9',
                }}
              />
              Daily Active Users
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
              <span
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#7c3aed',
                }}
              />
              New Registrations
            </span>
          </div>
        </>
      )}
    </SectionCard>
  );
};

export default ActivityGrowthChart;
