import { useState, useId } from 'react';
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
import { ACTIVITY_GROWTH_DATA, type TimeRangeKey } from '../data/dashboardData';

const RANGE_LABELS: Record<TimeRangeKey, string> = {
  '7d': 'Last 7 Days',
  '30d': 'Last 30 Days',
  '90d': 'Last 90 Days',
};

const formatAxisNumber = (value: number) => {
  if (value === 0) return '0';
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value);
};

const ActivityGrowthChart = () => {
  const [range, setRange] = useState<TimeRangeKey>('30d');
  const dauGradId = useId();
  const regGradId = useId();
  const data = ACTIVITY_GROWTH_DATA[range];

  return (
    <SectionCard
      title={`User Activity & Growth (${RANGE_LABELS[range]})`}
      delay={0.14}
      action={
        <select
          aria-label="Select activity timeframe"
          value={range}
          onChange={(e) => setRange(e.target.value as TimeRangeKey)}
          style={{
            padding: '6px 12px',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
            fontSize: '0.82rem',
            fontWeight: 500,
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          {(Object.keys(RANGE_LABELS) as TimeRangeKey[]).map((key) => (
            <option key={key} value={key}>
              {RANGE_LABELS[key]}
            </option>
          ))}
        </select>
      }
    >
      <div style={{ width: '100%', height: '270px', minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 4 }}>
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
                Number(value ?? 0).toLocaleString(),
                name === 'dau' ? 'Daily Active Users' : 'New Registrations',
              ]}
            />
            <Area
              type="monotone"
              dataKey="dau"
              name="dau"
              stroke="#0ea5e9"
              strokeWidth={2.5}
              fill={`url(#${dauGradId})`}
              activeDot={{ r: 5, fill: '#0ea5e9', stroke: '#ffffff', strokeWidth: 2 }}
              animationDuration={800}
            />
            <Area
              type="monotone"
              dataKey="registrations"
              name="registrations"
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
    </SectionCard>
  );
};

export default ActivityGrowthChart;

