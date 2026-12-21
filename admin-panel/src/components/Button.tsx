import type { ButtonProps } from './types';
import { COLORS } from '../constants';

const Button = ({
  children,
  onClick,
  variant = 'primary',
  disabled = false,
  type = 'submit',
}: ButtonProps) => {
  let bg = COLORS.primary;
  let color = COLORS.white;
  let border = 'none';

  if (variant === 'secondary') {
    bg = COLORS.accent;
  } else if (variant === 'outline') {
    bg = 'transparent';
    color = COLORS.primary;
    border = `1px solid ${COLORS.border}`;
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        backgroundColor: disabled ? '#94a3b8' : bg,
        color,
        border,
        padding: '10px 20px',
        borderRadius: '8px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: '0.95rem',
        fontWeight: 600,
        transition: 'background-color 0.2s ease, opacity 0.2s ease',
      }}
    >
      {children}
    </button>
  );
};

export default Button;
