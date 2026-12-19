import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock,
  Coins,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { COLORS, ROUTES } from '../constants';
import { INITIAL_DASHBOARD_USERS, type DashboardUser, type UserStatus } from '../data/dashboardData';
import StatCard from '../components/StatCard';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';
import CopyableText from '../components/CopyableText';
import { getInitials } from '../utils/formatters';

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const UserProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const stateUser = (location.state as { user?: DashboardUser } | null)?.user;
  const matchedUser =
    stateUser ?? INITIAL_DASHBOARD_USERS.find((item) => item.id === userId) ?? null;

  const [status, setStatus] = useState<UserStatus>(matchedUser?.status ?? 'Active');

  if (!matchedUser) {
    return (
      <div className="dashboard-stack">
        <div className="admin-card" style={{ padding: '32px', textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px', color: COLORS.textDark }}>User not found</h2>
          <p style={{ margin: '0 0 20px', color: COLORS.textLight }}>
            We could not locate a profile for ID "{userId}".
          </p>
          <button
            type="button"
            className="action-chip-btn"
            style={{ padding: '8px 16px', fontSize: '0.875rem' }}
            onClick={() => navigate(ROUTES.DASHBOARD)}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const toggleStatus = () => {
    setStatus((prev) => (prev === 'Suspended' ? 'Active' : 'Suspended'));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="dashboard-stack"
    >
      {/* Top Navigation Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <button
          type="button"
          className="action-chip-btn"
          onClick={() => navigate(ROUTES.DASHBOARD)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 14px',
            fontSize: '0.85rem',
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        <span style={{ fontSize: '0.82rem', color: COLORS.textLight, fontWeight: 500 }}>
          Account ID: <strong style={{ color: COLORS.textDark }}>{matchedUser.id}</strong>
        </span>
      </div>

      {/* Hero Profile Header Card */}
      <section
        className="admin-card"
        style={{
          padding: 'clamp(18px, 2.5vw, 26px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              backgroundColor: matchedUser.avatarBg,
              color: '#ffffff',
              fontSize: '1.35rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: `0 6px 18px ${matchedUser.avatarBg}40`,
            }}
          >
            {getInitials(matchedUser.name)}
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
                marginBottom: '6px',
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  color: COLORS.textDark,
                }}
              >
                {matchedUser.name}
              </h2>
              <StatusBadge label={status} />
              <StatusBadge label={`${matchedUser.role} Plan`} variant="info" />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '14px',
                fontSize: '0.85rem',
                color: COLORS.textLight,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Mail size={14} />
                {matchedUser.email}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={14} />
                {matchedUser.location}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <Calendar size={14} />
                Joined {matchedUser.joinedAt}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={toggleStatus}
            className={status === 'Suspended' ? 'action-approve-btn' : 'action-reject-btn'}
            style={{ padding: '9px 16px', fontSize: '0.85rem' }}
          >
            {status === 'Suspended' ? 'Restore Account' : 'Ban / Suspend Account'}
          </button>
        </div>
      </section>

      {/* Profile KPI Row */}
      <motion.div
        className="kpi-grid"
        variants={gridVariants}
        initial="hidden"
        animate="visible"
      >
        <StatCard
          title="Places Visited"
          value={String(matchedUser.placesVisited)}
          icon={<MapPin size={17} />}
          subtitle="Verified location visits"
        />
        <StatCard
          title="Saved Places"
          value={String(matchedUser.savedPlaces)}
          icon={<Bookmark size={17} />}
          subtitle="Bookmarked spots"
        />
        <StatCard
          title="Total Spent"
          value={matchedUser.totalSpent}
          icon={<CreditCard size={17} />}
          subtitle={`${matchedUser.role} subscription tier`}
        />
        <StatCard
          title="Available Credits"
          value={`${matchedUser.credits} cr`}
          icon={<Coins size={17} />}
          subtitle="Wallet & referral credits"
        />
      </motion.div>

      {/* Details + Recent Activity */}
      <div className="dashboard-middle-grid">
        <SectionCard title="Account Information" delay={0.12}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '16px',
            }}
          >
            {[
              { icon: <Mail size={15} />, label: 'Email Address', value: matchedUser.email },
              { icon: <Phone size={15} />, label: 'Phone Number', value: matchedUser.phone },
              { icon: <Clock size={15} />, label: 'Last Login', value: matchedUser.lastLogin },
              { icon: <Smartphone size={15} />, label: 'Primary Device', value: matchedUser.device },
              { icon: <UserCheck size={15} />, label: 'Account Plan', value: matchedUser.role },
            ].map((field) => (
              <div
                key={field.label}
                style={{
                  padding: '12px 14px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid #f1f5f9',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                    color: COLORS.textLight,
                    marginBottom: '5px',
                  }}
                >
                  {field.icon}
                  {field.label}
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: COLORS.textDark }}>
                  {field.value}
                </div>
              </div>
            ))}

            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid #f1f5f9',
              }}
            >
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                  color: COLORS.textLight,
                  marginBottom: '6px',
                }}
              >
                Referral Code
              </div>
              <CopyableText text={matchedUser.referralCode} mono pill />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Recent Account Activity" delay={0.16}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {matchedUser.recentLogs.map((log) => (
              <div
                key={log.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '11px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid #f1f5f9',
                }}
              >
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor:
                      status === 'Suspended' ? '#fee2e2' : status === 'Flagged' ? '#fef3c7' : '#e0f2fe',
                    color:
                      status === 'Suspended' ? '#dc2626' : status === 'Flagged' ? '#d97706' : '#0284c7',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {status === 'Active' ? <UserCheck size={14} /> : <ShieldAlert size={14} />}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.86rem', color: COLORS.textDark }}>
                    {log.action}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: COLORS.textLight, marginTop: '2px' }}>
                    {log.detail}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '4px' }}>
                    {log.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </motion.div>
  );
};

export default UserProfile;

