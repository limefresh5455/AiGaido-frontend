import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface SectionCardProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  noPaddingBody?: boolean;
  delay?: number;
}

const SectionCard = ({
  title,
  action,
  children,
  noPaddingBody = false,
  delay = 0.12,
}: SectionCardProps) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className="admin-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          padding: '18px 20px 14px',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: '1.05rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </h2>
        {action && <div>{action}</div>}
      </div>

      <div style={{ padding: noPaddingBody ? 0 : '0 20px 20px', flex: 1, minWidth: 0 }}>
        {children}
      </div>
    </motion.section>
  );
};

export default SectionCard;

