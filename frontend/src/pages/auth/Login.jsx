import { useState } from 'react';
import { login } from '../../services/authService';
import './auth.css';

const Login = ({
  onForgotPassword,
  onCreateAccount,
  onBackToPortal,
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setStatus({ type: 'error', text: 'Please enter both email and password.' });
      return;
    }

    setIsLoading(true);
    setStatus(null);

    try {
      const data = await login({ email: email.trim(), password });
      localStorage.setItem('token', data.token);
      setStatus({ type: 'success', text: data.message });
      onLoginSuccess?.(data.user);
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-badge" aria-label="VMS Logo">
            VMS
          </div>
          <p className="auth-brand">Vendor Management System</p>
          <h1 className="auth-title">Sign in</h1>
          <p className="auth-subtitle">Enter your credentials to access your account.</p>
        </div>

        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              className="auth-input"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <div className="auth-label-row">
              <label className="auth-label" htmlFor="login-password">
                Password
              </label>
              {onForgotPassword && (
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={onForgotPassword}
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="auth-input-wrap">
              <input
                id="login-password"
                className="auth-input auth-input--with-toggle"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="auth-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {(onCreateAccount || onBackToPortal) && (
          <div className="auth-footer">
            {onCreateAccount && (
              <div>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={onCreateAccount}
                >
                  Create account
                </button>
              </div>
            )}
            {onBackToPortal && (
              <div>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={onBackToPortal}
                >
                  Back to Portal
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
