import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { COLORS, ROUTES } from '../constants';
import AuthCard from '../components/AuthCard';
import Button from '../components/Button';
import PasswordField from '../components/PasswordField';
import { loginUser } from '../services/authService';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await loginUser({ email: email.trim(), password });
    if (result.success) {
      const token =
        result.data?.access_token ||
        result.data?.data?.access_token ||
        result.data?.token ||
        result.data?.data?.token;

      if (token) {
        localStorage.setItem('token', token);
      } else {
        setError('Invalid authentication token received.');
        setLoading(false);
        return;
      }

      navigate(ROUTES.DASHBOARD);
    } else if ('message' in result) {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <AuthCard title="AiGaido Admin" subtitle="Sign in to access the administration dashboard.">
      <form
        onSubmit={handleLogin}
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {notice && !error && (
          <div
            role="status"
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              backgroundColor: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#065f46',
              fontSize: '0.84rem',
              fontWeight: 500,
            }}
          >
            {notice}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="login-email" className="form-label">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            className="form-input"
            required
          />
        </div>

        <PasswordField
          id="login-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          show={showPassword}
          onToggleShow={() => setShowPassword((prev) => !prev)}
          onChange={setPassword}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-4px' }}>
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            state={{ email: email.trim() }}
            style={{
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#7c3aed',
              textDecoration: 'none',
            }}
          >
            Forgot password?
          </Link>
        </div>

        {error && (
          <p role="alert" style={{ color: COLORS.danger, fontSize: '0.85rem', margin: 0 }}>
            {error}
          </p>
        )}

        <Button disabled={loading}>{loading ? 'Logging in...' : 'Login'}</Button>
      </form>
    </AuthCard>
  );
};

export default Login;
