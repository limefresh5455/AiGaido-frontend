import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import SectionCard from './SectionCard';
import StatusBadge from './StatusBadge';
import Pagination from './Pagination';
import SuspendUserDialog from './SuspendUserDialog';
import TableSkeletonRows, { type SkeletonColumnConfig } from './TableSkeletonRows';
import {
  getAdminUsers,
  restoreAdminUser,
  suspendAdminUser,
  type AdminUserListItem,
  type AdminUserStatusFilter,
} from '../services/dashboardService';
import { AVATAR_PALETTE, formatDateTimeOrDash, formatInr, getInitials } from '../utils/formatters';

interface UsersTableProps {
  onUserStatusChanged?: () => void;
}

const USERS_SKELETON_COLUMNS: SkeletonColumnConfig[] = [
  { label: 'Name', width: '130px', subWidth: '64px' },
  { label: 'Email', width: '175px' },
  { label: 'Status', width: '82px', isPill: true },
  { label: 'Credits', width: '64px' },
  { label: 'Wallet', width: '72px' },
  { label: 'Last Login', width: '115px' },
  { label: 'Actions', width: '130px' },
];

const UsersTable = ({ onUserStatusChanged }: UsersTableProps) => {
  const limit = 20;
  const navigate = useNavigate();

  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [statusFilter, setStatusFilter] = useState<AdminUserStatusFilter>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionUserId, setActionUserId] = useState<number | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<AdminUserListItem | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const suspendDialogRef = useRef<HTMLDialogElement>(null);
  const debouncedSearchRef = useRef('');
  const isFirstSearchEffect = useRef(true);

  useEffect(() => {
    if (isFirstSearchEffect.current) {
      isFirstSearchEffect.current = false;
      return;
    }

    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      if (trimmed !== debouncedSearchRef.current) {
        debouncedSearchRef.current = trimmed;
        setLoading(true);
        setDebouncedSearch(trimmed);
        setOffset(0);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    void getAdminUsers({
      search: debouncedSearch,
      status: statusFilter,
      limit,
      offset,
    }).then((result) => {
      if (cancelled) return;
      if (result.success) {
        setUsers(result.data);
        setTotal(result.total);
        setError('');
      } else if ('message' in result) {
        setError(result.message);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, statusFilter, offset, refreshTick]);

  const reloadUsers = () => {
    setLoading(true);
    setRefreshTick((tick) => tick + 1);
  };

  const handleOpenSuspend = (user: AdminUserListItem) => {
    setSuspendTarget(user);
    suspendDialogRef.current?.showModal();
  };

  const handleConfirmSuspend = async (reason?: string) => {
    if (!suspendTarget) return;
    setActionUserId(suspendTarget.id);
    const result = await suspendAdminUser(suspendTarget.id, reason);
    setActionUserId(null);

    if (result.success) {
      suspendDialogRef.current?.close();
      setSuspendTarget(null);
      reloadUsers();
      onUserStatusChanged?.();
    } else if ('message' in result) {
      alert(result.message);
    }
  };

  const handleRestore = async (user: AdminUserListItem) => {
    setActionUserId(user.id);
    const result = await restoreAdminUser(user.id);
    setActionUserId(null);

    if (result.success) {
      reloadUsers();
      onUserStatusChanged?.();
    } else if ('message' in result) {
      alert(result.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <SectionCard
        title="Recent Users & Account Management"
        noPaddingBody
        delay={0.22}
        action={
          <div className="card-header-actions">
            <div className="card-header-search">
              <Search size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
              <input
                type="search"
                aria-label="Search users"
                placeholder="Search name or email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter users by status"
              className="filter-select"
              style={{ padding: '6px 12px', boxShadow: 'none', flexShrink: 0 }}
              value={statusFilter}
              onChange={(e) => {
                setLoading(true);
                setStatusFilter(e.target.value as AdminUserStatusFilter);
                setOffset(0);
              }}
            >
              <option value="all">All Users</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        }
      >
        {error && (
          <div style={{ padding: '12px 20px', color: '#dc2626', fontSize: '0.88rem' }}>{error}</div>
        )}

        <p className="sr-only" role="status">
          {loading ? 'Loading users' : ''}
        </p>

        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Recent users table"
          aria-busy={loading}
        >
          <table className="admin-table responsive-stacked-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Credits</th>
                <th>Wallet</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeletonRows columns={USERS_SKELETON_COLUMNS} rows={6} />
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '26px' }}
                  >
                    No users match your search or filter.
                  </td>
                </tr>
              ) : (
                users.map((user, index) => {
                  const normalizedStatus = user.status.toUpperCase();
                  const isSuspended = normalizedStatus === 'SUSPENDED';
                  const isDeleted = normalizedStatus === 'DELETED';
                  const isBusy = actionUserId === user.id;
                  const avatarBg = AVATAR_PALETTE[index % AVATAR_PALETTE.length];

                  return (
                    <tr key={user.id}>
                      <td data-label="Name">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              backgroundColor: avatarBg,
                              color: '#ffffff',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {getInitials(user.full_name || user.email)}
                          </span>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                              {user.full_name}
                            </div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                              #{user.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td data-label="Email" style={{ color: 'var(--text-secondary)' }}>
                        {user.email}
                      </td>
                      <td data-label="Status">
                        <StatusBadge label={user.status} />
                      </td>
                      <td data-label="Credits" style={{ fontWeight: 600 }}>
                        {Number(user.credits || 0).toLocaleString('en-IN')} cr
                      </td>
                      <td data-label="Wallet" style={{ fontWeight: 600, color: '#059669' }}>
                        {formatInr(user.wallet_balance)}
                      </td>
                      <td
                        data-label="Last Login"
                        style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}
                      >
                        {formatDateTimeOrDash(user.last_login_at)}
                      </td>
                      <td data-label="Actions">
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            className="action-chip-btn"
                            onClick={() => navigate(`/users/${user.id}`)}
                          >
                            View
                          </button>
                          {!isDeleted && (
                            <button
                              type="button"
                              disabled={isBusy}
                              className={
                                isSuspended ? 'action-chip-btn' : 'action-chip-btn danger'
                              }
                              onClick={() =>
                                isSuspended ? void handleRestore(user) : handleOpenSuspend(user)
                              }
                            >
                              {isBusy ? 'Updating...' : isSuspended ? 'Restore' : 'Ban/Suspend'}
                            </button>
                          )}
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
        itemCount={users.length}
        loading={loading}
        label="users"
        onPageChange={(nextOffset) => {
          setLoading(true);
          setOffset(nextOffset);
        }}
      />

      <SuspendUserDialog
        userName={suspendTarget?.full_name ?? ''}
        userId={suspendTarget?.id ?? 0}
        dialogRef={suspendDialogRef}
        submitting={actionUserId !== null}
        onConfirm={handleConfirmSuspend}
        onClose={() => setSuspendTarget(null)}
      />
    </div>
  );
};

export default UsersTable;
