import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { COLORS } from '../constants';

interface SuspendUserDialogProps {
  userName: string;
  userId: number;
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  submitting: boolean;
  onConfirm: (reason?: string) => Promise<void>;
  onClose: () => void;
}

const SuspendUserDialog = ({
  userName,
  userId,
  dialogRef,
  submitting,
  onConfirm,
  onClose,
}: SuspendUserDialogProps) => {
  const [reason, setReason] = useState('');
  const pressedOutsideRef = useRef(false);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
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

  const handleClose = () => {
    setReason('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onConfirm(reason);
    setReason('');
  };

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog"
      aria-labelledby="suspend-user-title"
      onClose={handleClose}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e)) {
          dialogRef.current?.close();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
          }}
        >
          <h1
            id="suspend-user-title"
            style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700, color: COLORS.textDark }}
          >
            Suspend Account
          </h1>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close suspend dialog"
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

        <p style={{ margin: '0 0 16px', fontSize: '0.88rem', color: COLORS.textLight, lineHeight: 1.5 }}>
          Are you sure you want to suspend <strong style={{ color: COLORS.textDark }}>{userName}</strong>{' '}
          (#{userId})? They will be blocked from accessing the app until restored.
        </p>

        <div className="form-field" style={{ marginBottom: '20px' }}>
          <label htmlFor="suspend-reason" className="form-label">
            Suspension Reason (Optional)
          </label>
          <textarea
            id="suspend-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Policy violation or suspicious activity"
            maxLength={500}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '9px',
              border: `1px solid ${COLORS.border}`,
              minHeight: '84px',
              resize: 'vertical',
              fontSize: '0.88rem',
              color: COLORS.textDark,
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={submitting}
            className="action-chip-btn"
            style={{ padding: '8px 15px', fontSize: '0.85rem', fontWeight: 600 }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: '8px 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Suspending...' : 'Confirm Suspend'}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default SuspendUserDialog;

