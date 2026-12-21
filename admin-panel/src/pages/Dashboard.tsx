import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, IndianRupee, UserCheck, Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import ActivityGrowthChart from '../components/ActivityGrowthChart';
import RecentActivityList from '../components/RecentActivityList';
import UsersTable from '../components/UsersTable';
import { getAdminDashboard, type AdminDashboardData } from '../services/dashboardService';
import { formatGrowthPct, formatInr } from '../utils/formatters';

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const Dashboard = () => {
  const [days, setDays] = useState(30);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getAdminDashboard(days).then((result) => {
      if (cancelled) return;
      if (result.success) {
        setDashboard(result.data);
        setError('');
      } else if ('message' in result) {
        setError(result.message);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [days, refreshTick]);

  const handleDaysChange = (nextDays: number) => {
    setLoading(true);
    setDays(nextDays);
  };

  const userGrowth = formatGrowthPct(dashboard?.total_users_growth_pct);
  const revenueGrowth = formatGrowthPct(dashboard?.revenue_growth_pct);
  const pendingPayments = dashboard?.pending_payment_requests ?? 0;

  return (
    <div className="dashboard-stack">
      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: '0.88rem',
            fontWeight: 500,
          }}
        >
          {error}
        </div>
      )}

      <motion.div
        className="kpi-grid"
        variants={gridVariants}
        initial="hidden"
        animate="visible"
      >
        <StatCard
          title="Total Users"
          value={(dashboard?.total_users ?? 0).toLocaleString('en-IN')}
          icon={<Users size={18} />}
          delta={userGrowth}
          deltaLabel={userGrowth ? `vs previous ${days}d` : undefined}
          loading={loading}
        />
        <StatCard
          title="Active Users (DAU/MAU)"
          value={`${(dashboard?.dau ?? 0).toLocaleString('en-IN')} / ${(dashboard?.mau ?? 0).toLocaleString('en-IN')}`}
          icon={<UserCheck size={18} />}
          subtitle="Daily / Monthly active"
          loading={loading}
        />
        <StatCard
          title="Total Revenue"
          value={formatInr(dashboard?.total_revenue_inr)}
          icon={<IndianRupee size={18} />}
          delta={revenueGrowth}
          deltaLabel={revenueGrowth ? `vs previous ${days}d` : undefined}
          loading={loading}
        />
        <StatCard
          title="Pending Payment Requests"
          value={pendingPayments.toLocaleString('en-IN')}
          icon={<AlertCircle size={18} />}
          badgeLabel={pendingPayments > 0 ? 'Action Required' : undefined}
          subtitle={pendingPayments === 0 ? 'All caught up' : undefined}
          valueTone={pendingPayments > 0 ? 'warning' : 'default'}
          loading={loading}
        />
      </motion.div>

      <div className="dashboard-middle-grid">
        <ActivityGrowthChart
          series={dashboard?.activity_series ?? []}
          days={days}
          onDaysChange={handleDaysChange}
          loading={loading}
        />
        <RecentActivityList items={dashboard?.recent_activity ?? []} loading={loading} />
      </div>

      <UsersTable onUserStatusChanged={() => setRefreshTick((tick) => tick + 1)} />
    </div>
  );
};

export default Dashboard;
