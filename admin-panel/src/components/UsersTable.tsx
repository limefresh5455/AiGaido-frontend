import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import SectionCard from './SectionCard';
import StatusBadge from './StatusBadge';
import type { DashboardUser, UserStatus } from '../data/dashboardData';
import { getInitials } from '../utils/formatters';

interface UsersTableProps {
  initialUsers: DashboardUser[];
}

type StatusFilter = 'All' | UserStatus;

const UsersTable = ({ initialUsers }: UsersTableProps) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<DashboardUser[]>(initialUsers);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      if (statusFilter !== 'All' && user.status !== statusFilter) return false;
      if (!query) return true;
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.role.toLowerCase().includes(query)
      );
    });
  }, [users, statusFilter, searchQuery]);

  const toggleUserSuspension = (id: string) => {
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id !== id) return user;
        const nextStatus: UserStatus = user.status === 'Suspended' ? 'Active' : 'Suspended';
        return { ...user, status: nextStatus };
      })
    );
  };

  return (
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
              placeholder="Search name, email, or role..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter users by status"
            className="filter-select"
            style={{ padding: '6px 12px', boxShadow: 'none', flexShrink: 0 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
          >
            <option value="All">All Items</option>
            <option value="Active">Active</option>
            <option value="Flagged">Flagged</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      }
    >
      <div className="table-wrapper" tabIndex={0} role="region" aria-label="Recent users table">
        <table className="admin-table responsive-stacked-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}
                >
                  No users match your search or filter.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td data-label="Name">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: user.avatarBg,
                          color: '#ffffff',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(user.name)}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td data-label="Email" style={{ color: 'var(--text-secondary)' }}>
                    {user.email}
                  </td>
                  <td data-label="Role" style={{ fontWeight: 500 }}>
                    {user.role}
                  </td>
                  <td data-label="Status">
                    <StatusBadge label={user.status} />
                  </td>
                  <td
                    data-label="Last Login"
                    style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}
                  >
                    {user.lastLogin}
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        className="action-chip-btn"
                        onClick={() => navigate(`/users/${user.id}`, { state: { user } })}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="action-chip-btn danger"
                        onClick={() => toggleUserSuspension(user.id)}
                      >
                        {user.status === 'Suspended' ? 'Restore' : 'Ban/Suspend'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
};

export default UsersTable;
