import { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Search, X } from 'lucide-react';
import { COLORS } from '../constants';
import {
  getPaymentRequests,
  updatePaymentRequestStatus,
  type PaymentRequest,
} from '../services/paymentService';
import SectionCard from '../components/SectionCard';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import CopyableText from '../components/CopyableText';
import TableSkeletonRows, { type SkeletonColumnConfig } from '../components/TableSkeletonRows';
import { AVATAR_PALETTE, formatInr, getInitials } from '../utils/formatters';

const PAYMENT_SKELETON_COLUMNS: SkeletonColumnConfig[] = [
  { label: 'User', width: '140px', subWidth: '185px' },
  { label: 'Requested Amount', width: '82px', subWidth: '92px' },
  { label: 'Payment Method & Details', width: '64px', subWidth: '150px' },
  { label: 'Date', width: '118px' },
  { label: 'Status', width: '88px', isPill: true },
  { label: 'Actions', width: '165px' },
];

const formatDateTime = (value: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const PaymentRequests = () => {
  const limit = 50;
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);
  const [newStatus, setNewStatus] = useState('APPROVED');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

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

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return requests;
    return requests.filter(
      (req) =>
        req.user_name?.toLowerCase().includes(query) ||
        req.user_email?.toLowerCase().includes(query) ||
        req.upi_id?.toLowerCase().includes(query) ||
        String(req.id).includes(query) ||
        String(req.user_id).includes(query)
    );
  }, [requests, searchQuery]);

  const openReviewModal = (req: PaymentRequest, presetStatus?: string) => {
    setSelectedRequest(req);
    setNewStatus(presetStatus ?? req.status);
    setAdminNotes(req.admin_notes || '');
    dialogRef.current?.showModal();
  };

  const closeReviewModal = () => {
    dialogRef.current?.close();
    setSelectedRequest(null);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;
    setUpdating(true);
    const result = await updatePaymentRequestStatus(selectedRequest.id, newStatus, adminNotes);
    if (result.success) {
      await fetchRequests();
      closeReviewModal();
    } else {
      alert(result.message);
    }
    setUpdating(false);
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
      {/* Search & Status Filter Toolbar */}
      <div className="toolbar-row">
        <div className="search-input-wrap">
          <Search size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
          <input
            type="search"
            aria-label="Search payment requests"
            placeholder="Search user, email, UPI ID, or request ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <select
          aria-label="Filter payment requests by status"
          className="filter-select"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setOffset(0);
          }}
        >
          <option value="ALL">All Requests</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {error && <p style={{ color: COLORS.danger, margin: 0 }}>{error}</p>}

      <p className="sr-only" role="status">
        {loading ? 'Loading payment requests' : ''}
      </p>

      <SectionCard
        title={`Payment Requests (${loading ? '...' : `${filteredRequests.length} Shown`})`}
        noPaddingBody
        delay={0.08}
      >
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
                <th>Requested Amount</th>
                <th>Payment Method &amp; Details</th>
                <th>Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <TableSkeletonRows columns={PAYMENT_SKELETON_COLUMNS} rows={8} />
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)' }}
                  >
                    No payment requests found.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req, index) => {
                  const avatarBg = AVATAR_PALETTE[index % AVATAR_PALETTE.length];
                  const isPending = req.status?.toUpperCase() === 'PENDING';

                  return (
                    <tr key={req.id}>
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
                            {getInitials(req.user_name)}
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, color: COLORS.textDark }}>
                              {req.user_name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: COLORS.textLight }}>
                              #{req.user_id} • {req.user_email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td data-label="Requested Amount">
                        <div style={{ fontWeight: 700, color: COLORS.textDark }}>
                          {formatInr(req.payment)}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: COLORS.textLight }}>
                          (Request #{req.id})
                        </div>
                      </td>

                      <td data-label="Payment Method & Details">
                        <div style={{ fontWeight: 600, color: COLORS.textDark, marginBottom: '2px' }}>
                          UPI
                        </div>
                        <CopyableText text={req.upi_id} />
                      </td>

                      <td data-label="Date">
                        <div style={{ color: COLORS.textDark, whiteSpace: 'nowrap' }}>
                          {formatDateTime(req.created_at)}
                        </div>
                        {req.processed_at && (
                          <div style={{ fontSize: '0.76rem', color: COLORS.textLight }}>
                            Processed: {formatDateTime(req.processed_at)}
                          </div>
                        )}
                      </td>

                      <td data-label="Status">
                        <StatusBadge label={req.status} />
                      </td>

                      <td data-label="Actions" style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: '6px',
                          }}
                        >
                          {isPending ? (
                            <>
                              <button
                                type="button"
                                className="action-approve-btn"
                                onClick={() => openReviewModal(req, 'APPROVED')}
                              >
                                Approve Pay
                              </button>
                              <button
                                type="button"
                                className="action-reject-btn"
                                onClick={() => openReviewModal(req, 'REJECTED')}
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="action-chip-btn"
                              onClick={() => openReviewModal(req)}
                            >
                              Review Details
                            </button>
                          )}
                          <button
                            type="button"
                            className="action-chip-btn"
                            aria-label={`Review request #${req.id}`}
                            onClick={() => openReviewModal(req)}
                            style={{ padding: '6px 7px', display: 'inline-flex', alignItems: 'center' }}
                          >
                            <MoreHorizontal size={14} />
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
        itemCount={requests.length}
        loading={loading}
        label="requests"
        onPageChange={setOffset}
      />

      {/* Native Accessible Review Request Dialog */}
      <dialog
        ref={dialogRef}
        className="admin-dialog"
        aria-labelledby="review-request-title"
        onClose={() => setSelectedRequest(null)}
        onPointerDown={(e) => {
          pressedOutsideRef.current = isOutsideDialog(e);
        }}
        onPointerUp={(e) => {
          if (pressedOutsideRef.current && isOutsideDialog(e)) {
            closeReviewModal();
          }
          pressedOutsideRef.current = false;
        }}
      >
        {selectedRequest && (
          <form onSubmit={handleUpdateStatus}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '18px',
              }}
            >
              <h1
                id="review-request-title"
                style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: COLORS.textDark }}
              >
                Review Payment Request
              </h1>
              <button
                type="button"
                onClick={closeReviewModal}
                aria-label="Close modal"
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
                marginBottom: '20px',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '16px',
              }}
            >
              <div style={{ flex: '1 1 140px', minWidth: 0 }}>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    marginBottom: '4px',
                  }}
                >
                  User
                </span>
                <div style={{ fontWeight: 600, color: COLORS.textDark }}>
                  {selectedRequest.user_name}
                </div>
                <div style={{ fontSize: '0.78rem', color: COLORS.textLight, wordBreak: 'break-all' }}>
                  {selectedRequest.user_email}
                </div>
              </div>

              <div style={{ flex: '1 1 100px', minWidth: 0 }}>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    marginBottom: '4px',
                  }}
                >
                  Amount
                </span>
                <div style={{ fontWeight: 700, color: '#059669', fontSize: '1.25rem' }}>
                  {formatInr(selectedRequest.payment)}
                </div>
              </div>

              <div style={{ flex: '1 1 100%', minWidth: 0 }}>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    marginBottom: '4px',
                  }}
                >
                  UPI ID
                </span>
                <div
                  style={{
                    backgroundColor: COLORS.white,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: `1px solid ${COLORS.border}`,
                  }}
                >
                  <CopyableText text={selectedRequest.upi_id} mono />
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label
                htmlFor="payment-status-select"
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#334155',
                }}
              >
                Status
              </label>
              <select
                id="payment-status-select"
                className="filter-select"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                style={{ width: '100%' }}
              >
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>

            <div style={{ marginBottom: '22px' }}>
              <label
                htmlFor="payment-admin-notes"
                style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#334155',
                }}
              >
                Admin Notes (Optional)
              </label>
              <textarea
                id="payment-admin-notes"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g. Paid via UPI UTR: 123456789012"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${COLORS.border}`,
                  minHeight: '84px',
                  outline: 'none',
                  resize: 'vertical',
                  fontSize: '0.875rem',
                  color: COLORS.textDark,
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={closeReviewModal}
                disabled={updating}
                className="action-chip-btn"
                style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 600 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                autoFocus
                disabled={updating}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: newStatus === 'APPROVED' ? '#16a34a' : COLORS.primary,
                  color: COLORS.white,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: updating ? 'not-allowed' : 'pointer',
                  opacity: updating ? 0.7 : 1,
                }}
              >
                {updating ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </motion.div>
  );
};

export default PaymentRequests;
