import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { COLORS } from '../constants';
import { getReferralActivities, type ReferralActivity } from '../services/referralActivityService';
import Pagination from '../components/Pagination';
import TableSkeletonRows, { type SkeletonColumnConfig } from '../components/TableSkeletonRows';

const REFERRAL_SKELETON_COLUMNS: SkeletonColumnConfig[] = [
  { label: 'User', width: '125px', subWidth: '175px' },
  { label: 'Referral Code', width: '96px' },
  { label: 'Total Referrals', width: '44px' },
  { label: 'Paid Referrals', width: '44px' },
  { label: 'Total Earned', width: '68px' },
  { label: 'Wallet Balance', width: '68px' },
];

const ReferralActivities = () => {
  const limit = 50;
  const [activities, setActivities] = useState<ReferralActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="dashboard-stack"
    >
      {error && <p style={{ color: COLORS.danger, margin: 0 }}>{error}</p>}

      <p className="sr-only" role="status">
        {loading ? 'Loading referral activities' : ''}
      </p>

      <div className="admin-card" style={{ overflow: 'hidden' }}>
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
                <th>Referral Code</th>
                <th>Total Referrals</th>
                <th>Paid Referrals</th>
                <th>Total Earned</th>
                <th>Wallet Balance</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeletonRows columns={REFERRAL_SKELETON_COLUMNS} rows={8} />
              ) : activities.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '24px', textAlign: 'center' }}>
                    No referral activities found.
                  </td>
                </tr>
              ) : (
                activities.map((activity, index) => (
                  <tr key={index}>
                    <td data-label="User">
                      <div style={{ fontWeight: 500, color: COLORS.textDark }}>
                        {activity.user_name}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: COLORS.textLight }}>
                        {activity.user_email}
                      </div>
                    </td>
                    <td data-label="Referral Code">
                      <span
                        style={{
                          backgroundColor: '#f1f5f9',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontFamily: 'monospace',
                          fontSize: '0.84rem',
                          color: COLORS.textDark,
                        }}
                      >
                        {activity.referral_code}
                      </span>
                    </td>
                    <td data-label="Total Referrals" style={{ fontWeight: 500 }}>
                      {activity.referral_count}
                    </td>
                    <td data-label="Paid Referrals" style={{ fontWeight: 500 }}>
                      {activity.paid_referral_count}
                    </td>
                    <td data-label="Total Earned" style={{ fontWeight: 600, color: '#059669' }}>
                      ₹{activity.referral_bonus_payment_get}
                    </td>
                    <td data-label="Wallet Balance" style={{ fontWeight: 600, color: COLORS.primary }}>
                      ₹{activity.wallet_balance}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        offset={offset}
        limit={limit}
        total={total}
        itemCount={activities.length}
        loading={loading}
        label="users"
        onPageChange={setOffset}
      />
    </motion.div>
  );
};

export default ReferralActivities;
