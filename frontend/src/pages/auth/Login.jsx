import { useState } from 'react';
import { login } from '../../services/authService';
import { useTheme } from '../../hooks/useTheme';
import { useIsMobile } from '../../hooks/useIsMobile';
import loginIllustration from '../../assets/images/login-illustration.jpg';
import loginIllustrationDark from '../../assets/images/login-illustration-dark.jpg';
import ThemeToggle from '../../components/common/ThemeToggle';
import PasswordToggleButton from './PasswordToggleButton';
import './auth.css';

const Login = ({
  onForgotPassword,
  onBackToPortal,
  onLoginSuccess,
}) => {
  const { isDark } = useTheme();
  const isMobile = useIsMobile();
  const [email, setEmail] = useState(
    () => localStorage.getItem('rememberedEmail') || ''
  );
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(localStorage.getItem('rememberedEmail'))
  );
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
      const normalizedEmail = email.trim();
      const data = await login({ email: normalizedEmail, password });

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      sessionStorage.removeItem('token');

      if (rememberMe) {
        localStorage.setItem('rememberedEmail', normalizedEmail);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      setStatus({ type: 'success', text: data.message });
      onLoginSuccess?.(data.user);
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-split-page">
      <div className="auth-theme-corner">
        <ThemeToggle />
      </div>
      <div className="auth-split-wrap">
        <div className="auth-split-card">
          <div className="auth-split-visual">
            <div className="auth-split-image-frame">
              <img
                src={isDark ? loginIllustrationDark : loginIllustration}
                alt="Welcome back to Vendor Management System"
                className="auth-split-image"
              />
            </div>
          </div>

          <div className="auth-split-form-panel">
            <div className="auth-split-header">
              <div className="auth-logo-badge" aria-label="VMS Logo">
                VMS
              </div>
              <p className="auth-brand">Vendor Management System</p>
              <h1 className="auth-split-title">Login</h1>
              <p className="auth-split-subtitle">
                Enter your credentials to access your portal
              </p>
            </div>

            {status && (
              <div
                className={`auth-message auth-message--${status.type}`}
                role="alert"
              >
                {status.text}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-field">
                <label className="auth-label" htmlFor="login-email">
                  Email
                </label>
                <div className="auth-icon-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                  <input
                    id="login-email"
                    className="auth-split-input"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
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
                <div className="auth-icon-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="login-password"
                    className="auth-split-input auth-split-input--with-toggle"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <PasswordToggleButton
                    showPassword={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                  />
                </div>
              </div>

              <div className="auth-remember-row">
                <label className="auth-checkbox-label" htmlFor="login-remember">
                  <input
                    id="login-remember"
                    type="checkbox"
                    className="auth-checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <div className="auth-split-submit-wrap">
                <button
                  type="submit"
                  className="auth-split-submit-btn"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Login Now'}
                </button>
              </div>
            </form>

            {!isMobile && onBackToPortal && (
              <div className="auth-footer auth-back-portal" style={{ marginTop: 16 }}>
                <div>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={onBackToPortal}
                  >
                    Back to Portal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
