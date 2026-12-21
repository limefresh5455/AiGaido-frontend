interface PaginationProps {
  offset: number;
  limit: number;
  total: number;
  itemCount: number;
  loading: boolean;
  label?: string;
  onPageChange: (nextOffset: number) => void;
}

const Pagination = ({
  offset,
  limit,
  total,
  itemCount,
  loading,
  label = 'items',
  onPageChange,
}: PaginationProps) => {
  const isFirstPage = offset === 0 || loading;
  const isLastPage = offset + limit >= total || loading;

  return (
    <div
      className="admin-card"
      aria-busy={loading}
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        padding: '14px 20px',
      }}
    >
      <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        {loading ? (
          <span
            className="skeleton-bar"
            aria-hidden="true"
            style={{ width: '190px', display: 'inline-block', verticalAlign: 'middle' }}
          />
        ) : (
          <>
            Showing <strong>{itemCount > 0 ? offset + 1 : 0}</strong> to{' '}
            <strong>{Math.min(offset + limit, total)}</strong> of <strong>{total}</strong> {label}
          </>
        )}
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          disabled={isFirstPage}
          onClick={() => onPageChange(Math.max(0, offset - limit))}
          className="action-chip-btn"
          style={{
            padding: '8px 14px',
            backgroundColor: isFirstPage ? '#f1f5f9' : 'var(--bg-surface)',
            cursor: isFirstPage ? 'not-allowed' : 'pointer',
            opacity: isFirstPage ? 0.65 : 1,
          }}
        >
          Previous
        </button>
        <button
          disabled={isLastPage}
          onClick={() => onPageChange(offset + limit)}
          className="action-chip-btn"
          style={{
            padding: '8px 14px',
            backgroundColor: isLastPage ? '#f1f5f9' : 'var(--bg-surface)',
            cursor: isLastPage ? 'not-allowed' : 'pointer',
            opacity: isLastPage ? 0.65 : 1,
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
