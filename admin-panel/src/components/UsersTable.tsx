import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import SectionCard from './SectionCard';
import StatusBadge from './StatusBadge';
import type { DashboardUser, UserStatus } from '../data/dashboardData';

interface UsersTableProps {
  initialUsers: DashboardUser[];
}

type StatusFilter = 'All' | UserStatus;

const getInitials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

const UsersTable = ({ initialUsers }: UsersTableProps) => {
  const [users, setUsers] = useState<DashboardUser[]>(initialUsers);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const filteredUsers =
    statusFilter === 'All' ? users : users.filter((user) => user.status === statusFilter);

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
        <select
          aria-label="Filter users by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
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
          <option value="All">All Items</option>
          <option value="Active">Active</option>
          <option value="Flagged">Flagged</option>
          <option value="Suspended">Suspended</option>
        </select>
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
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                  No users match the selected filter.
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
                  <td data-label="Last Login" style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {user.lastLogin}
                  </td>
                  <td data-label="Actions">
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <button type="button" className="action-chip-btn">
                        View
                      </button>
                      <button type="button" className="action-chip-btn">
                        Edit
                      </button>
                      <button
                        type="button"
                        className="action-chip-btn danger"
                        onClick={() => toggleUserSuspension(user.id)}
                      >
                        {user.status === 'Suspended' ? 'Restore' : 'Ban/Suspend'}
                      </button>
                      <button
                        type="button"
                        className="action-chip-btn"
                        aria-label={`More actions for ${user.name}`}
                        style={{ padding: '5px 7px', display: 'inline-flex', alignItems: 'center' }}
                      >
                        <MoreHorizontal size={14} />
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

