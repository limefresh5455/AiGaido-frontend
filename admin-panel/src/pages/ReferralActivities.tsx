import { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  CreditCard,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { COLORS } from '../constants';
import { getReferralActivities, type ReferralActivity } from '../services/referralActivityService';
import StatCard from '../components/StatCard';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import CopyableText from '../components/CopyableText';
import TableSkeletonRows, { type SkeletonColumnConfig } from '../components/TableSkeletonRows';
import { AVATAR_PALETTE, formatInr, getInitials } from '../utils/formatters';

type ReferralFilter = 'all' | 'paid' | 'wallet' | 'inactive';

const REFERRAL_SKELETON_COLUMNS: SkeletonColumnConfig[] = [
  { label: 'User', width: '140px', subWidth: '185px' },
  { label: 'Referrals', width: '76px', subWidth: '64px' },
  { label: 'Referral Code', width: '110px' },
  { label: 'Bonus & Wallet', width: '82px', subWidth: '96px' },
  { label: 'Status', width: '104px', isPill: true },
  { label: 'Actions', width: '110px' },
];

const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const getTierLabel = (activity: ReferralActivity) => {
  if (activity.paid_referral_count >= 5) return 'High Performer';
  if (activity.referral_count > 0) return 'Active Partner';
  return 'New Member';
};

const ReferralActivities = () => {
  const limit = 50;
  const [activities, setActivities] = useState<ReferralActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReferralFilter>('all');
  const [selectedActivity, setSelectedActivity] = useState<ReferralActivity | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  const fetchActivities = async () => {
    setLoading(true);
    setError('');
    const result = await getReferralActivities(limit, offset);
    if (result.success && result.data) {
      setActivities(result.data);
      setTotal(result.total || 0);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchActivities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset]);

  const summary = useMemo(() => {
    const totalWallet = activities.reduce((sum, item) => sum + (item.wallet_balance || 0), 0);
    const totalEarned = activities.reduce(
      (sum, item) => sum + (item.referral_bonus_payment_get || 0),
      0
    );
    const totalReferrals = activities.reduce((sum, item) => sum + (item.referral_count || 0), 0);
    const totalPaid = activities.reduce((sum, item) => sum + (item.paid_referral_count || 0), 0);
    const partnersWithBalance = activities.filter((item) => item.wallet_balance > 0).length;
    const activePartners = activities.filter((item) => item.referral_count > 0).length;
    const conversionRate =
      totalReferrals > 0 ? ((totalPaid / totalReferrals) * 100).toFixed(1) : '0.0';

    return {
      totalWallet,
      totalEarned,
      totalReferrals,
      totalPaid,
      partnersWithBalance,
      activePartners,
      conversionRate,
    };
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return activities.filter((item) => {
      if (statusFilter === 'paid' && item.paid_referral_count <= 0) return false;
      if (statusFilter === 'wallet' && item.wallet_balance <= 0) return false;
      if (statusFilter === 'inactive' && item.referral_count > 0) return false;

      if (!query) return true;
      return (
        item.user_name?.toLowerCase().includes(query) ||
        item.user_email?.toLowerCase().includes(query) ||
        item.referral_code?.toLowerCase().includes(query) ||
        String(item.user_id).includes(query)
      );
    });
  }, [activities, searchQuery, statusFilter]);

  const openDetailsModal = (activity: ReferralActivity) => {
    setSelectedActivity(activity);
    dialogRef.current?.showModal();
  };

  const closeDetailsModal = () => {
    dialogRef.current?.close();
    setSelectedActivity(null);
  };

  const isOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="dashboard-stack"
    >
      {/* Top Search & Filter Toolbar */}
      <div className="toolbar-row">
        <div className="search-input-wrap">
          <Search size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
          <input
            type="search"
            aria-label="Search referral activities"
            placeholder="Search user, email, referral code, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          aria-label="Filter referral members"
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as ReferralFilter)}
        >
          <option value="all">Filter: All Referral Members</option>
          <option value="paid">Paid Referrals Only</option>
          <option value="wallet">With Wallet Balance</option>
          <option value="inactive">No Referrals Yet</option>
        </select>
      </div>

      {error && <p style={{ color: COLORS.danger, margin: 0 }}>{error}</p>}

      {/* 4 KPI Summary Cards */}
      <motion.div
        className="kpi-grid"
        variants={gridVariants}
        initial="hidden"
        animate="visible"
      >
        <StatCard
          title="Wallet Balance Pool"
          value={formatInr(summary.totalWallet)}
          icon={<Clock size={17} />}
          headerBadge={summary.totalWallet > 0 ? 'Needs Review' : undefined}
          subtitle={`Active Wallets: ${summary.partnersWithBalance} • Page Total`}
          loading={loading}
        />
        <StatCard
          title="Total Bonus Earned"
          value={formatInr(summary.totalEarned)}
          icon={<TrendingUp size={17} />}
          delta={`${summary.conversionRate}%`}
          deltaLabel="paid conversion"
          loading={loading}
        />
        <StatCard
          title="Total Referrals"
          value={summary.totalReferrals.toLocaleString('en-IN')}
          icon={<CreditCard size={17} />}
          delta={`${summary.totalPaid} paid`}
          deltaLabel="referrals"
          loading={loading}
        />
        <StatCard
          title="Active Referral Members"
          value={total.toLocaleString('en-IN')}
          secondaryValue="Partners"
          icon={<Users size={17} />}
          subtitle={`${summary.activePartners} partners with referrals`}
          loading={loading}
        />
      </motion.div>

      <p className="sr-only" role="status">
        {loading ? 'Loading referral activities' : ''}
      </p>

      {/* Main Referral Activities Table */}
      <SectionCard
        title={`Referral Activities Overview (${loading ? '...' : `${filteredActivities.length} Shown`})`}
        noPaddingBody
        delay={0.1}
      >
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Referral activities table"
          aria-busy={loading}
        >
          <table className="admin-table responsive-stacked-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Referrals</th>
                <th>Referral Code</th>
                <th>Bonus &amp; Wallet</th>
                <th>Tier Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeletonRows columns={REFERRAL_SKELETON_COLUMNS} rows={8} />
              ) : filteredActivities.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)' }}
                  >
                    No referral activities match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredActivities.map((activity, index) => {
                  const avatarBg = AVATAR_PALETTE[index % AVATAR_PALETTE.length];
                  const tierLabel = getTierLabel(activity);

                  return (
                    <tr key={activity.user_id || index}>
                      <td data-label="User">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '50%',
                              backgroundColor: avatarBg,
                              color: '#ffffff',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {getInitials(activity.user_name)}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, color: COLORS.textDark }}>
                              {activity.user_name}
                            </div>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: activity.paid_referral_count > 0 ? '#059669' : COLORS.textLight,
                                fontWeight: activity.paid_referral_count > 0 ? 500 : 400,
                              }}
                            >
                              #{activity.user_id} •{' '}
                              {activity.paid_referral_count > 0
                                ? `Verified Referral: ${activity.paid_referral_count} paid`
                                : activity.user_email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td data-label="Referrals">
                        <div style={{ fontWeight: 700, color: COLORS.textDark }}>
                          {activity.referral_count} Total
                        </div>
                        <div style={{ fontSize: '0.78rem', color: COLORS.textLight }}>
                          ({activity.paid_referral_count} paid)
                        </div>
                      </td>

                      <td data-label="Referral Code">
                        <CopyableText text={activity.referral_code} mono pill />
                      </td>

                      <td data-label="Bonus & Wallet">
                        <div style={{ fontWeight: 700, color: '#059669' }}>
                          {formatInr(activity.referral_bonus_payment_get)}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: COLORS.textLight }}>
                          (Wallet: {formatInr(activity.wallet_balance)})
                        </div>
                      </td>

                      <td data-label="Tier Status">
                        <StatusBadge label={tierLabel} />
                      </td>

                      <td data-label="Actions">
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            className="action-chip-btn"
                            onClick={() => openDetailsModal(activity)}
                          >
                            View Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <Pagination
        offset={offset}
        limit={limit}
        total={total}
        itemCount={activities.length}
        loading={loading}
        label="users"
        onPageChange={setOffset}
      />

      {/* Native Accessible Partner Details Dialog */}
      <dialog
        ref={dialogRef}
        className="admin-dialog"
        aria-labelledby="referral-detail-title"
        onClose={() => setSelectedActivity(null)}
        onPointerDown={(e) => {
          pressedOutsideRef.current = isOutsideDialog(e);
        }}
        onPointerUp={(e) => {
          if (pressedOutsideRef.current && isOutsideDialog(e)) {
            closeDetailsModal();
          }
          pressedOutsideRef.current = false;
        }}
      >
        {selectedActivity && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '18px',
              }}
            >
              <h1
                id="referral-detail-title"
                style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0, color: COLORS.textDark }}
              >
                Partner Referral Details
              </h1>
              <button
                type="button"
                onClick={closeDetailsModal}
                aria-label="Close details dialog"
                style={{
                  background: '#f1f5f9',
                  border: 'none',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748b',
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid var(--border-color)',
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '14px',
                marginBottom: '20px',
              }}
            >
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  PARTNER
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '2px' }}>
                  {selectedActivity.user_name} (#{selectedActivity.user_id})
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {selectedActivity.user_email}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  REFERRAL CODE
                </div>
                <div style={{ marginTop: '4px' }}>
                  <CopyableText text={selectedActivity.referral_code} mono pill />
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  TIER STATUS
                </div>
                <div style={{ marginTop: '4px' }}>
                  <StatusBadge label={getTierLabel(selectedActivity)} />
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  REFERRALS (PAID / TOTAL)
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '2px' }}>
                  {selectedActivity.paid_referral_count} / {selectedActivity.referral_count}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  WALLET BALANCE
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: '#059669', marginTop: '2px' }}>
                  {formatInr(selectedActivity.wallet_balance)}
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  TOTAL BONUS EARNED
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: COLORS.primary, marginTop: '2px' }}>
                  {formatInr(selectedActivity.referral_bonus_payment_get)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                autoFocus
                onClick={closeDetailsModal}
                style={{
                  padding: '8px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: COLORS.primary,
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>
    </motion.div>
  );
};

export default ReferralActivities;
