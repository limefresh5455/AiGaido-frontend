import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { COLORS } from '../constants';
import {
  getPaymentRequests,
  updatePaymentRequestStatus,
  type PaymentRequest,
} from '../services/paymentService';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import TableSkeletonRows, { type SkeletonColumnConfig } from '../components/TableSkeletonRows';
import { X, ChevronDown } from 'lucide-react';

const PAYMENT_SKELETON_COLUMNS: SkeletonColumnConfig[] = [
  { label: 'User', width: '120px', subWidth: '170px' },
  { label: 'Payment', width: '64px' },
  { label: 'UPI ID', width: '135px' },
  { label: 'Status', width: '82px', isPill: true },
  { label: 'Created At', width: '92px' },
  { label: 'Processed At', width: '92px' },
];

const PaymentRequests = () => {
  const limit = 50;
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [error, setError] = useState('');

  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('APPROVED');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);

  const handleRowClick = (req: PaymentRequest) => {
    setSelectedRequest(req);
    setNewStatus(req.status);
    setAdminNotes(req.admin_notes || '');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  };

  const handleUpdateStatus = async () => {
    if (!selectedRequest) return;
    setUpdating(true);
    const result = await updatePaymentRequestStatus(selectedRequest.id, newStatus, adminNotes);
    if (result.success) {
      fetchRequests();
      handleCloseModal();
    } else {
      alert(result.message);
    }
    setUpdating(false);
  };

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
    setOffset(0);
    setIsFilterDropdownOpen(false);
  };

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    const result = await getPaymentRequests(filter, limit, offset);
    if (result.success && result.data) {
      setRequests(result.data);
      setTotal(result.total || 0);
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, offset]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="dashboard-stack"
    >
      <div
        className="admin-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '16px 20px',
          overflow: 'visible',
          position: 'relative',
          zIndex: 20,
        }}
      >
        <h2
          style={{ color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: 600, margin: 0 }}
        >
          Requests
        </h2>

        <div style={{ position: 'relative', minWidth: '180px' }}>
          <div
            onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
            style={{
              width: '100%',
              padding: '9px 14px',
              borderRadius: '8px',
              border: isFilterDropdownOpen
                ? `1px solid ${COLORS.accent}`
                : `1px solid ${COLORS.border}`,
              backgroundColor: COLORS.white,
              fontSize: '0.875rem',
              color: COLORS.textDark,
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'border-color 0.2s',
              userSelect: 'none',
            }}
          >
            <span style={{ fontWeight: 500 }}>
              {filter === 'ALL' ? 'All Requests' : filter.charAt(0) + filter.slice(1).toLowerCase()}
            </span>
            <ChevronDown
              size={18}
              color="#64748b"
              style={{
                transform: isFilterDropdownOpen ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s',
              }}
            />
          </div>

          {isFilterDropdownOpen && (
            <>
              <div
                onClick={() => setIsFilterDropdownOpen(false)}
                style={{ position: 'fixed', inset: 0, zIndex: 10 }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  width: '100%',
                  marginTop: '8px',
                  backgroundColor: COLORS.white,
                  borderRadius: '8px',
                  boxShadow:
                    '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  border: `1px solid ${COLORS.border}`,
                  zIndex: 25,
                  overflow: 'hidden',
                }}
              >
                {[
                  { value: 'ALL', label: 'All Requests' },
                  { value: 'PENDING', label: 'Pending' },
                  { value: 'APPROVED', label: 'Approved' },
                  { value: 'REJECTED', label: 'Rejected' },
                ].map((option) => (
                  <div
                    key={option.value}
                    onClick={() => handleFilterChange(option.value)}
                    style={{
                      padding: '10px 14px',
                      fontSize: '0.875rem',
                      color: filter === option.value ? COLORS.primary : '#334155',
                      cursor: 'pointer',
                      backgroundColor: filter === option.value ? '#f1f5f9' : 'transparent',
                      fontWeight: filter === option.value ? 600 : 400,
                      transition: 'background-color 0.15s',
                    }}
                    onMouseOver={(e) => {
                      if (filter !== option.value)
                        e.currentTarget.style.backgroundColor = '#f8fafc';
                    }}
                    onMouseOut={(e) => {
                      if (filter !== option.value)
                        e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {option.label}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {error && <p style={{ color: COLORS.danger, margin: 0 }}>{error}</p>}

      <p className="sr-only" role="status">
        {loading ? 'Loading payment requests' : ''}
      </p>

      <div className="admin-card" style={{ overflow: 'hidden' }}>
        <div
          className="table-wrapper"
          tabIndex={0}
          role="region"
          aria-label="Payment requests table"
          aria-busy={loading}
        >
          <table className="admin-table responsive-stacked-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Payment</th>
                <th>UPI ID</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Processed At</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeletonRows columns={PAYMENT_SKELETON_COLUMNS} rows={8} />
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '24px', textAlign: 'center' }}>
                    No requests found.
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr
                    key={req.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleRowClick(req)}
                  >
                    <td data-label="User">
                      <div style={{ fontWeight: 500, color: COLORS.textDark }}>{req.user_name}</div>
                      <div style={{ fontSize: '0.82rem', color: COLORS.textLight }}>
                        {req.user_email}
                      </div>
                    </td>
                    <td data-label="Payment" style={{ fontWeight: 600 }}>
                      ₹{req.payment}
                    </td>
                    <td data-label="UPI ID">{req.upi_id}</td>
                    <td data-label="Status">
                      <StatusBadge label={req.status} />
                    </td>
                    <td data-label="Created At" style={{ color: COLORS.textLight }}>
                      {new Date(req.created_at).toLocaleDateString()}
                    </td>
                    <td data-label="Processed At" style={{ color: COLORS.textLight }}>
                      {req.processed_at ? new Date(req.processed_at).toLocaleDateString() : '-'}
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
        itemCount={requests.length}
        loading={loading}
        label="requests"
        onPageChange={setOffset}
      />

      {isModalOpen && selectedRequest && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '16px',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            style={{
              backgroundColor: COLORS.white,
              padding: '24px',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              position: 'relative',
              maxHeight: '90dvh',
              overflowY: 'auto',
            }}
          >
            <button
              onClick={handleCloseModal}
              aria-label="Close modal"
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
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
                transition: 'all 0.2s',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.backgroundColor = '#e2e8f0';
                e.currentTarget.style.color = '#0f172a';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = '#f1f5f9';
                e.currentTarget.style.color = '#64748b';
              }}
            >
              <X size={18} />
            </button>

            <div style={{ marginBottom: '24px' }}>
              <h3
                style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600, color: COLORS.primary }}
              >
                Review Request
              </h3>
            </div>

            <div
              style={{
                backgroundColor: '#f8fafc',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '24px',
                border: '1px solid #f1f5f9',
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ flex: '1 1 120px', minWidth: 0 }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#64748b',
                      fontWeight: 600,
                      marginBottom: '4px',
                    }}
                  >
                    User
                  </span>
                  <div style={{ fontWeight: 500, color: '#0f172a', wordBreak: 'break-word' }}>
                    {selectedRequest.user_name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', wordBreak: 'break-all' }}>
                    {selectedRequest.user_email}
                  </div>
                </div>
                <div style={{ flex: '1 1 100px', minWidth: 0 }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#64748b',
                      fontWeight: 600,
                      marginBottom: '4px',
                    }}
                  >
                    Amount
                  </span>
                  <div style={{ fontWeight: 700, color: '#10b981', fontSize: '1.25rem' }}>
                    ₹{selectedRequest.payment}
                  </div>
                </div>
                <div style={{ flex: '1 1 100%', minWidth: 0 }}>
                  <span
                    style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#64748b',
                      fontWeight: 600,
                      marginBottom: '4px',
                    }}
                  >
                    UPI ID
                  </span>
                  <div
                    style={{
                      fontWeight: 500,
                      color: '#0f172a',
                      backgroundColor: '#ffffff',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      wordBreak: 'break-all',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {selectedRequest.upi_id}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '16px', position: 'relative' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#334155',
                }}
              >
                Status
              </label>

              <div
                onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: isStatusDropdownOpen ? `1px solid ${COLORS.accent}` : '1px solid #cbd5e1',
                  backgroundColor: COLORS.white,
                  fontSize: '0.875rem',
                  color: COLORS.textDark,
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'border-color 0.2s',
                  userSelect: 'none',
                }}
              >
                <span style={{ fontWeight: 500 }}>{newStatus}</span>
                <ChevronDown
                  size={18}
                  color="#64748b"
                  style={{
                    transform: isStatusDropdownOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s',
                  }}
                />
              </div>

              {isStatusDropdownOpen && (
                <>
                  <div
                    onClick={() => setIsStatusDropdownOpen(false)}
                    style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      marginTop: '8px',
                      backgroundColor: COLORS.white,
                      borderRadius: '8px',
                      boxShadow:
                        '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                      border: `1px solid ${COLORS.border}`,
                      zIndex: 20,
                      overflow: 'hidden',
                    }}
                  >
                    {['PENDING', 'APPROVED', 'REJECTED'].map((option) => (
                      <div
                        key={option}
                        onClick={() => {
                          setNewStatus(option);
                          setIsStatusDropdownOpen(false);
                        }}
                        style={{
                          padding: '10px 16px',
                          fontSize: '0.875rem',
                          color: newStatus === option ? COLORS.primary : '#334155',
                          cursor: 'pointer',
                          backgroundColor: newStatus === option ? '#f1f5f9' : 'transparent',
                          fontWeight: newStatus === option ? 600 : 400,
                          transition: 'background-color 0.15s',
                        }}
                        onMouseOver={(e) => {
                          if (newStatus !== option)
                            e.currentTarget.style.backgroundColor = '#f8fafc';
                        }}
                        onMouseOut={(e) => {
                          if (newStatus !== option)
                            e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        {option}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#334155',
                }}
              >
                Admin Notes (Optional)
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g. Paid via UPI UTR: 123456789012"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  minHeight: '80px',
                  outline: 'none',
                  resize: 'vertical',
                  fontSize: '0.875rem',
                  color: COLORS.textDark,
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = COLORS.accent)}
                onBlur={(e) => (e.currentTarget.style.borderColor = '#cbd5e1')}
              />
            </div>

            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end',
                paddingTop: '8px',
              }}
            >
              <button
                onClick={handleCloseModal}
                disabled={updating}
                className="action-chip-btn"
                style={{ padding: '8px 16px', fontSize: '0.875rem', fontWeight: 600 }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                disabled={updating}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: COLORS.primary,
                  color: COLORS.white,
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                  opacity: updating ? 0.7 : 1,
                }}
                onMouseOver={(e) =>
                  !updating && (e.currentTarget.style.backgroundColor = COLORS.primaryHover)
                }
                onMouseOut={(e) =>
                  !updating && (e.currentTarget.style.backgroundColor = COLORS.primary)
                }
              >
                {updating ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default PaymentRequests;
