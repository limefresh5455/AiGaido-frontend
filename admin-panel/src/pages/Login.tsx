import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { COLORS, ROUTES } from '../constants';
import Button from '../components/Button';
import { loginUser } from '../services/authService';
import appLogo from '../assets/logo.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await loginUser({ email, password });
    if (result.success) {
      const token = result.data?.token || result.data?.data?.token || result.data?.access_token;

      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.setItem('token', 'true');
      }

      navigate(ROUTES.DASHBOARD);
    } else if ('message' in result) {
      setError(result.message);
    }
    setLoading(false);
  };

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
          padding: '36px 32px',
          width: '100%',
          maxWidth: '400px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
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
          <h2 style={{ color: COLORS.textDark, margin: 0, fontSize: '1.35rem', fontWeight: 700 }}>
            AiGaido Admin
          </h2>
        </div>

        <form
          onSubmit={handleLogin}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                color: COLORS.textDark,
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: `1px solid ${COLORS.border}`,
                fontSize: '0.925rem',
                color: COLORS.textDark,
                outline: 'none',
              }}
            />
          </div>
          <div>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                color: COLORS.textDark,
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: `1px solid ${COLORS.border}`,
                fontSize: '0.925rem',
                color: COLORS.textDark,
                outline: 'none',
              }}
            />
          </div>

          {error && <p style={{ color: COLORS.danger, fontSize: '0.875rem', margin: 0 }}>{error}</p>}

          <Button disabled={loading}>{loading ? 'Logging in...' : 'Login'}</Button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
