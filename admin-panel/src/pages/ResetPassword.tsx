import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { COLORS, ROUTES } from '../constants';
import AuthCard from '../components/AuthCard';
import Button from '../components/Button';
import PasswordField from '../components/PasswordField';
import { forgotPassword, resetPassword } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{6}$/;

interface ResetErrors {
  email?: string;
  otp?: string;
  newPassword?: string;
  confirmPassword?: string;
}

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as {
    email?: string;
    otpExpiresInSeconds?: number;
    notice?: string;
  } | null;

  const [email, setEmail] = useState(routeState?.email || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [touched, setTouched] = useState<Record<keyof ResetErrors, boolean>>({
    email: false,
    otp: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [fieldErrors, setFieldErrors] = useState<ResetErrors>({});
  const [serverError, setServerError] = useState('');
  const [statusNotice, setStatusNotice] = useState(routeState?.notice || '');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(routeState?.email ? 30 : 0);

  const emailRef = useRef<HTMLInputElement>(null);
  const otpRef = useRef<HTMLInputElement>(null);
  const newPassRef = useRef<HTMLInputElement>(null);
  const confirmPassRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((sec) => Math.max(0, sec - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const validateField = (
    field: keyof ResetErrors,
    values = { email, otp, newPassword, confirmPassword }
  ): string | undefined => {
    if (field === 'email') {
      const trimmed = values.email.trim();
      if (!trimmed) return 'Email address is required.';
      if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
    }
    if (field === 'otp') {
      if (!values.otp.trim()) return 'Enter the 6-digit OTP.';
      if (!OTP_REGEX.test(values.otp.trim())) return 'OTP must be exactly 6 digits.';
    }
    if (field === 'newPassword') {
      if (!values.newPassword.trim()) return 'Enter a new password.';
      if (/\s/.test(values.newPassword)) return 'Password cannot contain spaces.';
      if (values.newPassword.length < 8) return 'Use at least 8 characters.';
    }
    if (field === 'confirmPassword') {
      if (!values.confirmPassword.trim()) return 'Confirm your new password.';
      if (values.confirmPassword !== values.newPassword) return 'Passwords do not match.';
    }
    return undefined;
  };

  const handleFieldChange = (field: keyof ResetErrors, value: string) => {
    const cleanValue = field === 'otp' ? value.replace(/\D/g, '').slice(0, 6) : value;
    const nextValues = { email, otp, newPassword, confirmPassword, [field]: cleanValue };

    if (field === 'email') setEmail(cleanValue);
    if (field === 'otp') setOtp(cleanValue);
    if (field === 'newPassword') setNewPassword(cleanValue);
    if (field === 'confirmPassword') setConfirmPassword(cleanValue);

    setServerError('');

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, nextValues) }));
    }
    if (field === 'newPassword' && fieldErrors.confirmPassword) {
      setFieldErrors((prev) => ({
        ...prev,
        confirmPassword: validateField('confirmPassword', nextValues),
      }));
    }
  };

  const handleFieldBlur = (field: keyof ResetErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const values = { email, otp, newPassword, confirmPassword };
    if (!values[field] && !touched[field]) return;
    setFieldErrors((prev) => ({ ...prev, [field]: validateField(field, values) }));
  };

  const handleResendOtp = async () => {
    const emailErr = validateField('email');
    if (emailErr) {
      setFieldErrors((prev) => ({ ...prev, email: emailErr }));
      emailRef.current?.focus();
      return;
    }

    setResending(true);
    setServerError('');
    const result = await forgotPassword(email.trim());
    setResending(false);

    if (result.success) {
      setStatusNotice(result.data.message || `A new OTP has been sent to ${email.trim()}.`);
      setCooldown(30);
    } else if ('message' in result) {
      setServerError(result.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const errors: ResetErrors = {
      email: validateField('email'),
      otp: validateField('otp'),
      newPassword: validateField('newPassword'),
      confirmPassword: validateField('confirmPassword'),
    };
    setFieldErrors(errors);
    setTouched({ email: true, otp: true, newPassword: true, confirmPassword: true });

    if (errors.email) {
      emailRef.current?.focus();
      return;
    }
    if (errors.otp) {
      otpRef.current?.focus();
      return;
    }
    if (errors.newPassword) {
      newPassRef.current?.focus();
      return;
    }
    if (errors.confirmPassword) {
      confirmPassRef.current?.focus();
      return;
    }

    setSubmitting(true);
    const result = await resetPassword({
      email: email.trim(),
      otp: otp.trim(),
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    setSubmitting(false);

    if (result.success) {
      navigate(ROUTES.LOGIN, {
        replace: true,
        state: {
          notice: result.message || 'Password reset successfully. Please log in with your new password.',
        },
      });
    } else if ('message' in result) {
      setServerError(result.message);
    }
  };

  return (
    <AuthCard
      title="Verify OTP & Reset Password"
      subtitle="Enter the 6-digit OTP sent to your email along with your new password."
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {statusNotice && !serverError && (
          <div
            role="status"
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              color: '#1e40af',
              fontSize: '0.83rem',
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {statusNotice}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="reset-email" className="form-label">
            Email Address{' '}
            <span aria-hidden="true" style={{ color: '#dc2626' }}>
              *
            </span>
          </label>
          <input
            ref={emailRef}
            id="reset-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            onBlur={() => handleFieldBlur('email')}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'reset-email-error' : undefined}
            className="form-input"
          />
          {fieldErrors.email && (
            <span id="reset-email-error" className="field-error-text">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="form-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="reset-otp" className="form-label">
              6-Digit OTP{' '}
              <span aria-hidden="true" style={{ color: '#dc2626' }}>
                *
              </span>
            </label>
            <button
              type="button"
              disabled={resending || cooldown > 0}
              onClick={handleResendOtp}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: resending || cooldown > 0 ? COLORS.textLight : '#7c3aed',
                cursor: resending || cooldown > 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <RefreshCw size={12} />
              {resending
                ? 'Sending...'
                : cooldown > 0
                ? `Resend in ${cooldown}s`
                : 'Resend OTP'}
            </button>
          </div>
          <input
            ref={otpRef}
            id="reset-otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            enterKeyHint="next"
            maxLength={6}
            pattern="\d{6}"
            required
            placeholder="000000"
            value={otp}
            onChange={(e) => handleFieldChange('otp', e.target.value)}
            onBlur={() => handleFieldBlur('otp')}
            aria-invalid={Boolean(fieldErrors.otp)}
            aria-describedby={fieldErrors.otp ? 'reset-otp-error' : undefined}
            className="form-input"
            style={{
              fontFamily: 'monospace',
              fontSize: '1.1rem',
              fontWeight: 700,
              letterSpacing: '0.35em',
              textAlign: 'center',
            }}
          />
          {fieldErrors.otp && (
            <span id="reset-otp-error" className="field-error-text">
              {fieldErrors.otp}
            </span>
          )}
        </div>

        <PasswordField
          id="reset-new-password"
          name="new_password"
          label="New Password"
          autoComplete="new-password"
          hint="At least 8 characters with no spaces."
          value={newPassword}
          error={fieldErrors.newPassword}
          show={showNew}
          onToggleShow={() => setShowNew((prev) => !prev)}
          onChange={(val) => handleFieldChange('newPassword', val)}
          onBlur={() => handleFieldBlur('newPassword')}
          inputRef={newPassRef}
        />

        <PasswordField
          id="reset-confirm-password"
          name="confirm_password"
          label="Confirm Password"
          autoComplete="new-password"
          value={confirmPassword}
          error={fieldErrors.confirmPassword}
          show={showConfirm}
          onToggleShow={() => setShowConfirm((prev) => !prev)}
          onChange={(val) => handleFieldChange('confirmPassword', val)}
          onBlur={() => handleFieldBlur('confirmPassword')}
          inputRef={confirmPassRef}
        />

        {serverError && (
          <p role="alert" style={{ color: COLORS.danger, fontSize: '0.85rem', margin: 0 }}>
            {serverError}
          </p>
        )}

        <Button disabled={submitting}>
          {submitting ? 'Resetting Password...' : 'Reset Password'}
        </Button>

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

export default ResetPassword;

