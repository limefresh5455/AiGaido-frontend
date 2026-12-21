import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { COLORS } from '../constants';
import appLogo from '../assets/logo.png';

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

const AuthCard = ({ title, subtitle, children }: AuthCardProps) => {
  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100dvh',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.background,
        padding: '16px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="admin-card"
        style={{
          padding: '34px 30px',
          width: '100%',
          maxWidth: '420px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <img
            src={appLogo}
            alt="AiGaido logo"
            width={44}
            height={44}
            style={{
              width: '44px',
              height: '44px',
              aspectRatio: '1',
              borderRadius: '12px',
              objectFit: 'cover',
              display: 'inline-block',
              marginBottom: '12px',
            }}
          />
          <h1
            style={{
              color: COLORS.textDark,
              margin: 0,
              fontSize: '1.35rem',
              fontWeight: 700,
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              style={{
                margin: '8px 0 0',
                fontSize: '0.86rem',
                color: COLORS.textLight,
                lineHeight: 1.45,
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </motion.div>
    </div>
  );
};

export default AuthCard;

