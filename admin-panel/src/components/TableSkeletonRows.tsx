export interface SkeletonColumnConfig {
  label: string;
  width: string;
  subWidth?: string;
  isPill?: boolean;
}

interface TableSkeletonRowsProps {
  columns: SkeletonColumnConfig[];
  rows?: number;
}

const TableSkeletonRows = ({ columns, rows = 8 }: TableSkeletonRowsProps) => {
  return (
    <>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <tr key={`skeleton-row-${rowIndex}`} aria-hidden="true">
          {columns.map((col, colIndex) => (
            <td key={`skeleton-cell-${rowIndex}-${colIndex}`} data-label={col.label}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span
                  className={col.isPill ? 'skeleton-pill' : 'skeleton-bar'}
                  style={{ width: col.width, maxWidth: '100%' }}
                />
                {col.subWidth && (
                  <span
                    className="skeleton-bar"
                    style={{ width: col.subWidth, maxWidth: '100%', height: '10px' }}
                  />
                )}
              </div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
};

export default TableSkeletonRows;

