import { useState } from 'react';
import { forgotPassword, resetPassword } from '../../services/authService';
import { useTheme } from '../../hooks/useTheme';
import forgotPasswordIllustration from '../../assets/images/forgot-password-illustration.jpg';
import forgotPasswordIllustrationDark from '../../assets/images/forgot-password-illustration-dark.jpg';
import ThemeToggle from '../../components/common/ThemeToggle';
import PasswordToggleButton from './PasswordToggleButton';
import './auth.css';

const ForgotPassword = ({ onBackToLogin }) => {
  const { isDark } = useTheme();
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleRequestReset = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      setStatus({ type: 'error', text: 'Please enter your email address.' });
      return;
    }

    setIsLoading(true);
    setStatus(null);

    try {
      const data = await forgotPassword({ email: email.trim() });
      setStatus({ type: 'success', text: data.message });

      if (data.resetToken) {
        setToken(data.resetToken);
      }
      setStep('reset');
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!token.trim() || !newPassword) {
      setStatus({
        type: 'error',
        text: 'Please enter the reset token and a new password.',
      });
      return;
    }

    if (newPassword.length < 6) {
      setStatus({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }

    setIsLoading(true);
    setStatus(null);

    try {
      const data = await resetPassword({ token: token.trim(), newPassword });
      setStatus({ type: 'success', text: data.message });
      setNewPassword('');
      setToken('');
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
          <div className="auth-split-form-panel">
            <div className="auth-split-header">
              <div className="auth-logo-badge" aria-label="VMS Logo">
                VMS
              </div>
              <p className="auth-brand">Vendor Management System</p>
              <h1 className="auth-split-title">
                {step === 'request' ? 'FORGOT PASSWORD' : 'RESET PASSWORD'}
              </h1>
              <p className="auth-split-subtitle">
                {step === 'request'
                  ? "Enter your email address and we'll send you a reset link"
                  : 'Enter your reset token and choose a new password'}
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

            {step === 'request' ? (
              <form className="auth-form" onSubmit={handleRequestReset} noValidate>
                <div className="auth-field">
                  <label className="auth-label" htmlFor="forgot-email">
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
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <input
                      id="forgot-email"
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

                <div className="auth-split-submit-wrap">
                  <button
                    type="submit"
                    className="auth-split-submit-btn"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </div>
              </form>
            ) : (
              <form className="auth-form" onSubmit={handleResetPassword} noValidate>
                <div className="auth-field">
                  <label className="auth-label" htmlFor="reset-token">
                    Reset Token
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
                        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                      </svg>
                    </span>
                    <input
                      id="reset-token"
                      className="auth-split-input"
                      type="text"
                      placeholder="Paste your reset token"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="reset-password">
                    New Password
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
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                    <input
                      id="reset-password"
                      className="auth-split-input auth-split-input--with-toggle"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                    />
                    <PasswordToggleButton
                      showPassword={showPassword}
                      onToggle={() => setShowPassword((prev) => !prev)}
                    />
                  </div>
                </div>

                <div className="auth-split-submit-wrap">
                  <button
                    type="submit"
                    className="auth-split-submit-btn"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Resetting...' : 'Reset Password'}
                  </button>
                </div>
              </form>
            )}

            <div className="auth-split-divider">Account Options</div>
            <div className="auth-footer" style={{ marginTop: 0 }}>
              <div>
                {step === 'request' ? (
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      setStatus(null);
                      setStep('reset');
                    }}
                  >
                    Already have a reset token?
                  </button>
                ) : (
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      setStatus(null);
                      setStep('request');
                    }}
                  >
                    Request a new token
                  </button>
                )}
                {onBackToLogin && (
                  <>
                    {' · '}
                    <button
                      type="button"
                      className="auth-link-btn"
                      onClick={onBackToLogin}
                    >
                      Back to Sign In
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="auth-split-visual">
            <div className="auth-split-image-frame">
              <img
                src={
                  isDark
                    ? forgotPasswordIllustrationDark
                    : forgotPasswordIllustration
                }
                alt="Reset your Vendor Management System password"
                className="auth-split-image"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
