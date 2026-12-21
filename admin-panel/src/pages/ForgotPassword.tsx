import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COLORS, ROUTES } from '../constants';
import AuthCard from '../components/AuthCard';
import Button from '../components/Button';
import { forgotPassword } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ForgotPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = (location.state as { email?: string } | null)?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [touched, setTouched] = useState(false);
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);

  const validateEmail = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return 'Please enter your admin email address.';
    if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const err = validateEmail(email);
    setFieldError(err);
    setTouched(true);

    if (err) {
      emailRef.current?.focus();
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim();
    const result = await forgotPassword(cleanEmail);
    setLoading(false);

    if (result.success) {
      navigate(ROUTES.RESET_PASSWORD, {
        state: {
          email: result.data.email || cleanEmail,
          otpExpiresInSeconds: result.data.otp_expires_in_seconds,
          notice: result.data.message || `OTP sent to ${cleanEmail}.`,
        },
      });
    } else if ('message' in result) {
      setServerError(result.message);
    }
  };

  return (
    <AuthCard
      title="Forgot Password"
      subtitle="Enter your admin email address and we will send a 6-digit OTP to reset your password."
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        <div className="form-field">
          <label htmlFor="forgot-email" className="form-label">
            Email Address{' '}
            <span aria-hidden="true" style={{ color: '#dc2626' }}>
              *
            </span>
          </label>
          <input
            ref={emailRef}
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => {
              const val = e.target.value;
              setEmail(val);
              setServerError('');
              if (fieldError) setFieldError(validateEmail(val));
            }}
            onBlur={() => {
              setTouched(true);
              if (email || touched) setFieldError(validateEmail(email));
            }}
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? 'forgot-email-error' : undefined}
            className="form-input"
          />
          {fieldError && (
            <span id="forgot-email-error" className="field-error-text">
              {fieldError}
            </span>
          )}
        </div>

        {serverError && (
          <p role="alert" style={{ color: COLORS.danger, fontSize: '0.85rem', margin: 0 }}>
            {serverError}
          </p>
        )}

        <Button disabled={loading}>{loading ? 'Sending OTP...' : 'Send OTP'}</Button>

        <div style={{ textAlign: 'center', paddingTop: '4px' }}>
          <Link
            to={ROUTES.LOGIN}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: COLORS.textLight,
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={15} />
            Back to Login
          </Link>
        </div>
      </form>
    </AuthCard>
  );
};

export default ForgotPassword;

