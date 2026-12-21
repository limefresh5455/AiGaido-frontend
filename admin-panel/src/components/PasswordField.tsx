import { Eye, EyeOff } from 'lucide-react';

export interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  value: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  show: boolean;
  onToggleShow: () => void;
  onChange: (value: string) => void;
  onBlur?: () => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const PasswordField = ({
  id,
  name,
  label,
  autoComplete,
  value,
  placeholder,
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
          placeholder={placeholder}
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

export default PasswordField;

