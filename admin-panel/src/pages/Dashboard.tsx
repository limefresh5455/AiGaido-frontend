import { motion } from 'framer-motion';
import { AlertCircle, DollarSign, UserCheck, Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import ActivityGrowthChart from '../components/ActivityGrowthChart';
import RecentActivityList from '../components/RecentActivityList';
import UsersTable from '../components/UsersTable';
import {
  DASHBOARD_STATS,
  INITIAL_DASHBOARD_USERS,
  RECENT_ACTIVITY_ITEMS,
  type DashboardStatItem,
} from '../data/dashboardData';

const STAT_ICONS: Record<DashboardStatItem['iconName'], React.ReactNode> = {
  users: <Users size={18} />,
  activeUsers: <UserCheck size={18} />,
  revenue: <DollarSign size={18} />,
  moderation: <AlertCircle size={18} />,
};

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const Dashboard = () => {
  return (
    <div className="dashboard-stack">
      <motion.div
        className="kpi-grid"
        variants={gridVariants}
        initial="hidden"
        animate="visible"
      >
        {DASHBOARD_STATS.map((stat) => (
          <StatCard
            key={stat.id}
            title={stat.title}
            value={stat.value}
            icon={STAT_ICONS[stat.iconName]}
            delta={stat.delta}
            deltaLabel={stat.deltaLabel}
            sparkline={stat.sparkline}
            badgeLabel={stat.badgeLabel}
            valueTone={stat.valueTone}
          />
        ))}
      </motion.div>

      <div className="dashboard-middle-grid">
        <ActivityGrowthChart />
        <RecentActivityList items={RECENT_ACTIVITY_ITEMS} />
      </div>

      <UsersTable initialUsers={INITIAL_DASHBOARD_USERS} />
    </div>
  );
};

export default Dashboard;

