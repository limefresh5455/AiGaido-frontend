import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock,
  Coins,
  CreditCard,
  IndianRupee,
  Mail,
  MapPin,
  ShieldAlert,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { COLORS, ROUTES } from '../constants';
import {
  getAdminUserProfile,
  restoreAdminUser,
  suspendAdminUser,
  type AdminUserProfileData,
} from '../services/dashboardService';
import StatCard from '../components/StatCard';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';
import SuspendUserDialog from '../components/SuspendUserDialog';
import {
  formatDateOrDash,
  formatDateTimeOrDash,
  formatInr,
  getInitials,
} from '../utils/formatters';

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const ACTIVITY_PREVIEW_LIMIT = 2;

const formatActivityType = (type: string) =>
  type
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

const getActivityVisual = (type: string) => {
  const normalized = type.toLowerCase();
  if (normalized.includes('suspend') || normalized.includes('reject')) {
    return { bg: '#fee2e2', color: '#dc2626', icon: <ShieldAlert size={14} /> };
  }
  if (normalized.includes('payment') || normalized.includes('withdraw')) {
    return { bg: '#fef3c7', color: '#d97706', icon: <CreditCard size={14} /> };
  }
  if (normalized.includes('place') || normalized.includes('visit')) {
    return { bg: '#ecfdf5', color: '#059669', icon: <MapPin size={14} /> };
  }
  return { bg: '#e0f2fe', color: '#0284c7', icon: <UserCheck size={14} /> };
};

const UserProfile = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<AdminUserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  const suspendDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void getAdminUserProfile(userId).then((result) => {
      if (cancelled) return;
      if (result.success) {
        setUser(result.data);
        setError('');
      } else if ('message' in result) {
        setError(result.message);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const refreshProfile = async () => {
    if (!userId) return;
    setLoading(true);
    const result = await getAdminUserProfile(userId);
    if (result.success) {
      setUser(result.data);
      setError('');
    } else if ('message' in result) {
      setError(result.message);
    }
    setLoading(false);
  };

  const handleConfirmSuspend = async (reason?: string) => {
    if (!user) return;
    setActionBusy(true);
    const result = await suspendAdminUser(user.id, reason);
    setActionBusy(false);

    if (result.success) {
      suspendDialogRef.current?.close();
      await refreshProfile();
    } else if ('message' in result) {
      alert(result.message);
    }
  };

  const handleRestore = async () => {
    if (!user) return;
    setActionBusy(true);
    const result = await restoreAdminUser(user.id);
    setActionBusy(false);

    if (result.success) {
      await refreshProfile();
    } else if ('message' in result) {
      alert(result.message);
    }
  };

  if (!loading && !user) {
    return (
      <div className="dashboard-stack">
        <div className="admin-card" style={{ padding: '32px', textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px', color: COLORS.textDark }}>User not found</h2>
          <p style={{ margin: '0 0 20px', color: COLORS.textLight }}>
            {error || `We could not locate a profile for #${userId}.`}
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

  const normalizedStatus = user?.status.toUpperCase() ?? '';
  const isSuspended = normalizedStatus === 'SUSPENDED';
  const isDeleted = normalizedStatus === 'DELETED';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="dashboard-stack"
    >
      <p className="sr-only" role="status">
        {loading ? 'Loading user profile' : ''}
      </p>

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
          Account ID: <strong style={{ color: COLORS.textDark }}>#{user?.id ?? userId}</strong>
        </span>
      </div>

      {/* Hero Profile Header Card */}
      <section
        className="admin-card"
        aria-busy={loading}
        style={{
          padding: 'clamp(18px, 2.5vw, 26px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        {loading || !user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', width: '100%' }}>
            <span
              className="skeleton-pill"
              aria-hidden="true"
              style={{ width: '68px', height: '68px', flexShrink: 0 }}
            />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span
                className="skeleton-bar"
                aria-hidden="true"
                style={{ width: '210px', height: '20px' }}
              />
              <span
                className="skeleton-bar"
                aria-hidden="true"
                style={{ width: '320px', height: '14px' }}
              />
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #7c3aed 0%, #0ea5e9 100%)',
                  color: '#ffffff',
                  fontSize: '1.35rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 8px 20px rgba(124, 58, 237, 0.25)',
                }}
              >
                {getInitials(user.full_name || user.email)}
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
                    {user.full_name}
                  </h2>
                  <StatusBadge label={user.status} />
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
                    {user.email}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <MapPin size={14} />
                    {user.location_address || '—'}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <Calendar size={14} />
                    Joined {formatDateOrDash(user.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {!isDeleted && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() =>
                    isSuspended ? void handleRestore() : suspendDialogRef.current?.showModal()
                  }
                  className={isSuspended ? 'action-approve-btn' : 'action-reject-btn'}
                  style={{ padding: '9px 16px', fontSize: '0.85rem' }}
                >
                  {actionBusy
                    ? 'Updating...'
                    : isSuspended
                      ? 'Restore Account'
                      : 'Ban / Suspend Account'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Suspension Notice (when suspended) */}
      {!loading && user && isSuspended && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            padding: '14px 18px',
            borderRadius: '12px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: '0.88rem',
          }}
        >
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontWeight: 700, marginBottom: '2px' }}>
              Account Suspended{' '}
              {user.suspended_at ? `on ${formatDateTimeOrDash(user.suspended_at)}` : ''}
            </div>
            <div>Reason: {user.suspension_reason || 'No reason provided.'}</div>
          </div>
        </div>
      )}

      {/* Profile KPI Row (credits & wallet_balance shown separately) */}
      <motion.div
        variants={gridVariants}
        initial="hidden"
        animate="visible"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
          gap: '16px',
        }}
      >
        <StatCard
          title="Places Visited"
          value={String(user?.places_visited_count ?? 0)}
          icon={<MapPin size={17} />}
          subtitle="Verified location visits"
          loading={loading}
        />
        <StatCard
          title="Saved Places"
          value={String(user?.saved_places_count ?? 0)}
          icon={<Bookmark size={17} />}
          subtitle="Bookmarked spots"
          loading={loading}
        />
        <StatCard
          title="Total Spent"
          value={formatInr(user?.total_spent_inr)}
          icon={<IndianRupee size={17} />}
          subtitle="Total INR spent"
          loading={loading}
        />
        <StatCard
          title="Available Credits"
          value={`${Number(user?.credits ?? 0).toLocaleString('en-IN')} cr`}
          icon={<Coins size={17} />}
          subtitle="In-app credits"
          loading={loading}
        />
        <StatCard
          title="Wallet Balance"
          value={formatInr(user?.wallet_balance)}
          icon={<Wallet size={17} />}
          subtitle="Referral wallet (INR)"
          loading={loading}
        />
      </motion.div>

      {/* Account Information + Recent Activity */}
      <div className="dashboard-middle-grid">
        <SectionCard title="Account Information" delay={0.12}>
          {loading || !user ? (
            <div
              aria-busy="true"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '16px',
              }}
            >
              {Array.from({ length: 4 }, (_, idx) => (
                <div
                  key={`info-skel-${idx}`}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid #f1f5f9',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <span
                    className="skeleton-bar"
                    aria-hidden="true"
                    style={{ width: '45%', height: '11px' }}
                  />
                  <span
                    className="skeleton-bar"
                    aria-hidden="true"
                    style={{ width: '80%', height: '16px' }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '16px',
              }}
            >
              {[
                { icon: <Mail size={15} />, label: 'Email Address', value: user.email },
                {
                  icon: <Clock size={15} />,
                  label: 'Last Login',
                  value: formatDateTimeOrDash(user.last_login_at),
                },
                {
                  icon: <MapPin size={15} />,
                  label: 'Location',
                  value: user.location_address || '—',
                },
                {
                  icon: <Calendar size={15} />,
                  label: 'Member Since',
                  value: formatDateOrDash(user.created_at),
                },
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
                  <div
                    style={{
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      color: COLORS.textDark,
                      wordBreak: 'break-word',
                    }}
                  >
                    {field.value}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Recent Account Activity" delay={0.16}>
          {loading ? (
            <div aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Array.from({ length: 2 }, (_, idx) => (
                <div
                  key={`uact-skel-${idx}`}
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid #f1f5f9',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                  }}
                >
                  <span
                    className="skeleton-bar"
                    aria-hidden="true"
                    style={{ width: '55%', height: '13px' }}
                  />
                  <span
                    className="skeleton-bar"
                    aria-hidden="true"
                    style={{ width: '85%', height: '11px' }}
                  />
                </div>
              ))}
            </div>
          ) : !user || user.recent_activity.length === 0 ? (
            <div
              style={{
                padding: '20px 8px',
                textAlign: 'center',
                color: COLORS.textLight,
                fontSize: '0.88rem',
              }}
            >
              No recent activity recorded for this user.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {user.recent_activity.slice(0, ACTIVITY_PREVIEW_LIMIT).map((log, idx) => {
                const visual = getActivityVisual(log.type);
                return (
                  <div
                    key={`${log.type}-${log.timestamp}-${idx}`}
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
                        backgroundColor: visual.bg,
                        color: visual.color,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {visual.icon}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem', color: COLORS.textDark }}>
                        {formatActivityType(log.type)}
                      </div>
                      <div
                        style={{ fontSize: '0.78rem', color: COLORS.textLight, marginTop: '2px' }}
                      >
                        {log.description}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginTop: '4px' }}>
                        {formatDateTimeOrDash(log.timestamp)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SectionCard>
      </div>

      <SuspendUserDialog
        userName={user?.full_name ?? ''}
        userId={user?.id ?? 0}
        dialogRef={suspendDialogRef}
        submitting={actionBusy}
        onConfirm={handleConfirmSuspend}
        onClose={() => {}}
      />
    </motion.div>
  );
};

export default UserProfile;
