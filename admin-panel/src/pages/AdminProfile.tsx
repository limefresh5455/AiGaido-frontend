import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Pencil,
  RefreshCw,
  User,
} from 'lucide-react';
import { COLORS } from '../constants';
import {
  changeAdminPassword,
  getAdminProfile,
  updateAdminProfile,
  type AdminProfileData,
} from '../services/authService';
import SectionCard from '../components/SectionCard';
import { getInitials } from '../utils/formatters';

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  value: string;
  hint?: string;
  error?: string;
  show: boolean;
  onToggleShow: () => void;
  onChange: (value: string) => void;
  onBlur: () => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const PasswordField = ({
  id,
  name,
  label,
  autoComplete,
  value,
  hint,
  error,
  show,
  onToggleShow,
  onChange,
  onBlur,
  inputRef,
}: PasswordFieldProps) => {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="form-field">
      <label htmlFor={id} className="form-label">
        {label}{' '}
        <span aria-hidden="true" style={{ color: '#dc2626' }}>
          *
        </span>
      </label>

      {hint && (
        <span id={hintId} className="form-hint">
          {hint}
        </span>
      )}

      <div className="password-input-wrap">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="form-input"
        />
        <button
          type="button"
          className="password-toggle-btn"
          aria-pressed={show}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          onClick={onToggleShow}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>

      {error && (
        <span id={errorId} className="field-error-text">
          {error}
        </span>
      )}
    </div>
  );
};

interface PasswordErrors {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

interface ProfileErrors {
  fullName?: string;
  email?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AdminProfile = () => {
  const [profile, setProfile] = useState<AdminProfileData | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');

  // Edit profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [profileTouched, setProfileTouched] = useState<Record<keyof ProfileErrors, boolean>>({
    fullName: false,
    email: false,
  });
  const [profileFieldErrors, setProfileFieldErrors] = useState<ProfileErrors>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [touched, setTouched] = useState<Record<keyof PasswordErrors, boolean>>({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [fieldErrors, setFieldErrors] = useState<PasswordErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const oldPassRef = useRef<HTMLInputElement>(null);
  const newPassRef = useRef<HTMLInputElement>(null);
  const confirmPassRef = useRef<HTMLInputElement>(null);

  const applyProfileResult = (result: Awaited<ReturnType<typeof getAdminProfile>>) => {
    if (result.success) {
      setProfile(result.data);
      setFullName(result.data.full_name || '');
      setEmail(result.data.email || '');
      setProfileError('');
    } else if ('message' in result) {
      setProfileError(result.message);
    }
    setLoadingProfile(false);
  };

  useEffect(() => {
    let cancelled = false;
    void getAdminProfile().then((result) => {
      if (!cancelled) applyProfileResult(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadProfile = async () => {
    setLoadingProfile(true);
    setProfileError('');
    setProfileFeedback(null);
    const result = await getAdminProfile();
    applyProfileResult(result);
  };

  const startEditingProfile = () => {
    if (!profile) return;
    setFullName(profile.full_name || '');
    setEmail(profile.email || '');
    setProfileFieldErrors({});
    setProfileTouched({ fullName: false, email: false });
    setProfileFeedback(null);
    setIsEditingProfile(true);
  };

  const cancelEditingProfile = () => {
    setIsEditingProfile(false);
    setProfileFieldErrors({});
    setProfileTouched({ fullName: false, email: false });
  };

  const validateProfileField = (
    field: keyof ProfileErrors,
    values = { fullName, email }
  ): string | undefined => {
    if (field === 'fullName') {
      if (!values.fullName.trim()) return 'Full name is required.';
      if (values.fullName.trim().length < 2) return 'Enter at least 2 characters.';
    }
    if (field === 'email') {
      if (!values.email.trim()) return 'Email address is required.';
      if (!EMAIL_REGEX.test(values.email.trim())) return 'Enter a valid email address.';
    }
    return undefined;
  };

  const handleProfileFieldChange = (field: keyof ProfileErrors, value: string) => {
    const nextValues = { fullName, email, [field]: value };
    if (field === 'fullName') setFullName(value);
    if (field === 'email') setEmail(value);
    setProfileFeedback(null);

    if (profileFieldErrors[field]) {
      setProfileFieldErrors((prev) => ({
        ...prev,
        [field]: validateProfileField(field, nextValues),
      }));
    }
  };

  const handleProfileFieldBlur = (field: keyof ProfileErrors) => {
    setProfileTouched((prev) => ({ ...prev, [field]: true }));
    const values = { fullName, email };
    if (!values[field] && !profileTouched[field]) return;
    setProfileFieldErrors((prev) => ({
      ...prev,
      [field]: validateProfileField(field, values),
    }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);

    const errors: ProfileErrors = {
      fullName: validateProfileField('fullName'),
      email: validateProfileField('email'),
    };
    setProfileFieldErrors(errors);
    setProfileTouched({ fullName: true, email: true });

    if (errors.fullName) {
      nameInputRef.current?.focus();
      return;
    }
    if (errors.email) {
      emailInputRef.current?.focus();
      return;
    }

    setSavingProfile(true);
    const result = await updateAdminProfile({
      full_name: fullName.trim(),
      email: email.trim(),
    });
    setSavingProfile(false);

    if (result.success) {
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              full_name: result.data.full_name ?? fullName.trim(),
              email: result.data.email ?? email.trim(),
            }
          : prev
      );
      setIsEditingProfile(false);
      setProfileFeedback({ type: 'success', message: result.message });
    } else {
      setProfileFeedback({ type: 'error', message: result.message });
    }
  };

  const validateField = (
    field: keyof PasswordErrors,
    values = { oldPassword, newPassword, confirmPassword }
  ): string | undefined => {
    if (field === 'oldPassword') {
      if (!values.oldPassword.trim()) return 'Enter your current password.';
      if (/\s/.test(values.oldPassword)) return 'Password cannot contain spaces.';
    }
    if (field === 'newPassword') {
      if (!values.newPassword.trim()) return 'Enter a new password.';
      if (/\s/.test(values.newPassword)) return 'Password cannot contain spaces.';
      if (values.newPassword.length < 8) return 'Use at least 8 characters.';
      if (values.oldPassword && values.newPassword === values.oldPassword) {
        return 'New password must be different from your current password.';
      }
    }
    if (field === 'confirmPassword') {
      if (!values.confirmPassword.trim()) return 'Confirm your new password.';
      if (values.confirmPassword !== values.newPassword) return 'Passwords do not match.';
    }
    return undefined;
  };

  const handleFieldChange = (field: keyof PasswordErrors, value: string) => {
    const nextValues = {
      oldPassword,
      newPassword,
      confirmPassword,
      [field]: value,
    };

    if (field === 'oldPassword') setOldPassword(value);
    if (field === 'newPassword') setNewPassword(value);
    if (field === 'confirmPassword') setConfirmPassword(value);

    setSubmitFeedback(null);

    if (fieldErrors[field]) {
      const updatedErr = validateField(field, nextValues);
      setFieldErrors((prev) => ({ ...prev, [field]: updatedErr }));
    }
    if (field === 'newPassword' && fieldErrors.confirmPassword) {
      const confirmErr = validateField('confirmPassword', nextValues);
      setFieldErrors((prev) => ({ ...prev, confirmPassword: confirmErr }));
    }
  };

  const handleFieldBlur = (field: keyof PasswordErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const valueMap = { oldPassword, newPassword, confirmPassword };
    if (!valueMap[field] && !touched[field]) return;
    const err = validateField(field, valueMap);
    setFieldErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitFeedback(null);

    const errors: PasswordErrors = {
      oldPassword: validateField('oldPassword'),
      newPassword: validateField('newPassword'),
      confirmPassword: validateField('confirmPassword'),
    };
    setFieldErrors(errors);
    setTouched({ oldPassword: true, newPassword: true, confirmPassword: true });

    if (errors.oldPassword) {
      oldPassRef.current?.focus();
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
    const result = await changeAdminPassword({
      old_password: oldPassword,
      new_password: newPassword,
      confirm_new_password: confirmPassword,
    });
    setSubmitting(false);

    if (result.success) {
      setSubmitFeedback({ type: 'success', message: result.message });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFieldErrors({});
      setTouched({ oldPassword: false, newPassword: false, confirmPassword: false });
    } else {
      setSubmitFeedback({ type: 'error', message: result.message });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="profile-stack"
    >
      <p className="sr-only" role="status">
        {loadingProfile ? 'Loading admin profile' : ''}
      </p>

      {/* Unified Profile Overview & Editable Account Details Card */}
      <section
        className="admin-card"
        aria-busy={loadingProfile}
        style={{
          padding: 'clamp(18px, 2.5vw, 26px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        {loadingProfile ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', width: '100%' }}>
              <span
                className="skeleton-pill"
                aria-hidden="true"
                style={{ width: '64px', height: '64px', flexShrink: 0 }}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span
                  className="skeleton-bar"
                  aria-hidden="true"
                  style={{ width: '210px', height: '20px' }}
                />
                <span
                  className="skeleton-bar"
                  aria-hidden="true"
                  style={{ width: '240px', height: '14px' }}
                />
              </div>
            </div>
            <div className="profile-two-col">
              {Array.from({ length: 2 }, (_, idx) => (
                <div
                  key={`profile-skel-${idx}`}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--bg-subtle)',
                    border: '1px solid #f1f5f9',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <span
                    className="skeleton-bar"
                    aria-hidden="true"
                    style={{ width: '42%', height: '11px' }}
                  />
                  <span
                    className="skeleton-bar"
                    aria-hidden="true"
                    style={{ width: '78%', height: '16px' }}
                  />
                </div>
              ))}
            </div>
          </>
        ) : profile ? (
          <>
            {/* Top Identity Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '16px',
                paddingBottom: '18px',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: '62px',
                    height: '62px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
                    color: '#ffffff',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 8px 20px rgba(124, 58, 237, 0.25)',
                  }}
                >
                  {getInitials(profile.full_name || profile.email)}
                </div>

                <div>
                  <h2
                    style={{
                      margin: '0 0 4px 0',
                      fontSize: '1.3rem',
                      fontWeight: 700,
                      color: COLORS.textDark,
                    }}
                  >
                    {profile.full_name || 'Administrator'}
                  </h2>
                  <div style={{ fontSize: '0.88rem', color: COLORS.textLight }}>
                    {profile.email}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={loadProfile}
                  className="action-chip-btn"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 13px',
                    fontSize: '0.83rem',
                    fontWeight: 600,
                  }}
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={startEditingProfile}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#7c3aed',
                      color: '#ffffff',
                      fontSize: '0.83rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Pencil size={13} />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            {/* Account Details View or Edit Form */}
            {isEditingProfile ? (
              <form
                onSubmit={handleSaveProfile}
                noValidate
                style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div className="profile-two-col">
                  <div className="form-field">
                    <label htmlFor="admin-full-name" className="form-label">
                      Full Name{' '}
                      <span aria-hidden="true" style={{ color: '#dc2626' }}>
                        *
                      </span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="admin-full-name"
                      name="full_name"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => handleProfileFieldChange('fullName', e.target.value)}
                      onBlur={() => handleProfileFieldBlur('fullName')}
                      aria-invalid={Boolean(profileFieldErrors.fullName)}
                      aria-describedby={
                        profileFieldErrors.fullName ? 'admin-name-error' : undefined
                      }
                      className="form-input"
                    />
                    {profileFieldErrors.fullName && (
                      <span id="admin-name-error" className="field-error-text">
                        {profileFieldErrors.fullName}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="admin-email" className="form-label">
                      Email Address{' '}
                      <span aria-hidden="true" style={{ color: '#dc2626' }}>
                        *
                      </span>
                    </label>
                    <input
                      ref={emailInputRef}
                      id="admin-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      value={email}
                      onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                      onBlur={() => handleProfileFieldBlur('email')}
                      aria-invalid={Boolean(profileFieldErrors.email)}
                      aria-describedby={profileFieldErrors.email ? 'admin-email-error' : undefined}
                      className="form-input"
                    />
                    {profileFieldErrors.email && (
                      <span id="admin-email-error" className="field-error-text">
                        {profileFieldErrors.email}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={cancelEditingProfile}
                    disabled={savingProfile}
                    className="action-chip-btn"
                    style={{ padding: '8px 15px', fontSize: '0.84rem', fontWeight: 600 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '9px',
                      border: 'none',
                      backgroundColor: '#7c3aed',
                      color: '#ffffff',
                      fontWeight: 600,
                      fontSize: '0.85rem',
                      cursor: savingProfile ? 'not-allowed' : 'pointer',
                      opacity: savingProfile ? 0.7 : 1,
                    }}
                  >
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-two-col">
                {[
                  {
                    icon: <User size={15} />,
                    label: 'Full Name',
                    value: profile.full_name || 'Admin',
                  },
                  { icon: <Mail size={15} />, label: 'Email Address', value: profile.email },
                ].map((field) => (
                  <div
                    key={field.label}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid #f1f5f9',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.03em',
                        color: COLORS.textLight,
                        marginBottom: '6px',
                      }}
                    >
                      {field.icon}
                      {field.label}
                    </div>
                    <div
                      style={{
                        fontSize: '0.94rem',
                        fontWeight: 600,
                        color: COLORS.textDark,
                        wordBreak: 'break-word',
                      }}
                    >
                      {field.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {profileFeedback && (
              <div
                role={profileFeedback.type === 'error' ? 'alert' : 'status'}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  backgroundColor: profileFeedback.type === 'success' ? '#ecfdf5' : '#fef2f2',
                  border: `1px solid ${profileFeedback.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
                  color: profileFeedback.type === 'success' ? '#065f46' : '#991b1b',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                }}
              >
                {profileFeedback.type === 'success' ? (
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
                ) : (
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
                )}
                <span>{profileFeedback.message}</span>
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <span style={{ color: COLORS.danger, fontSize: '0.88rem' }}>
              {profileError || 'Unable to load admin profile.'}
            </span>
            <button type="button" className="action-chip-btn" onClick={loadProfile}>
              Retry
            </button>
          </div>
        )}
      </section>

      {/* Change Password Card */}
      <SectionCard title="Security & Change Password" delay={0.1}>
        <form
          aria-labelledby="change-password-heading"
          onSubmit={handleChangePasswordSubmit}
          noValidate
          style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <div
            id="change-password-heading"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.84rem',
              color: COLORS.textLight,
            }}
          >
            <KeyRound size={15} color="#7c3aed" />
            <span>Update your admin account password securely.</span>
          </div>

          <PasswordField
            id="current-password"
            name="old_password"
            label="Current Password"
            autoComplete="current-password"
            value={oldPassword}
            error={fieldErrors.oldPassword}
            show={showOld}
            onToggleShow={() => setShowOld((prev) => !prev)}
            onChange={(val) => handleFieldChange('oldPassword', val)}
            onBlur={() => handleFieldBlur('oldPassword')}
            inputRef={oldPassRef}
          />

          <div className="profile-two-col">
            <PasswordField
              id="new-password"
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
              id="confirm-password"
              name="confirm_new_password"
              label="Confirm New Password"
              autoComplete="new-password"
              hint="Must match your new password."
              value={confirmPassword}
              error={fieldErrors.confirmPassword}
              show={showConfirm}
              onToggleShow={() => setShowConfirm((prev) => !prev)}
              onChange={(val) => handleFieldChange('confirmPassword', val)}
              onBlur={() => handleFieldBlur('confirmPassword')}
              inputRef={confirmPassRef}
            />
          </div>

          {submitFeedback && (
            <div
              role={submitFeedback.type === 'error' ? 'alert' : 'status'}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: '10px',
                backgroundColor: submitFeedback.type === 'success' ? '#ecfdf5' : '#fef2f2',
                border: `1px solid ${submitFeedback.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
                color: submitFeedback.type === 'success' ? '#065f46' : '#991b1b',
                fontSize: '0.85rem',
                fontWeight: 500,
              }}
            >
              {submitFeedback.type === 'success' ? (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              ) : (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              )}
              <span>{submitFeedback.message}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '4px' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '10px 22px',
                borderRadius: '9px',
                border: 'none',
                backgroundColor: '#7c3aed',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
                transition: 'opacity 0.15s ease',
              }}
            >
              {submitting ? 'Updating Password...' : 'Update Password'}
            </button>
          </div>
        </form>
      </SectionCard>
    </motion.div>
  );
};

export default AdminProfile;
