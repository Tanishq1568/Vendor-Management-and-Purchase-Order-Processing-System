import { useState } from 'react';
import { forgotPassword, resetPassword } from '../../services/authService';
import './auth.css';

const ForgotPassword = ({ onBackToLogin }) => {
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
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-badge" aria-label="VMS Logo">
            VMS
          </div>
          <p className="auth-brand">Vendor Management System</p>
          <h1 className="auth-title">
            {step === 'request' ? 'Forgot password' : 'Reset password'}
          </h1>
          <p className="auth-subtitle">
            {step === 'request'
              ? "Enter your email address and we'll send you a reset link."
              : 'Enter your reset token and choose a new password.'}
          </p>
        </div>

        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        {step === 'request' ? (
          <form className="auth-form" onSubmit={handleRequestReset} noValidate>
            <div className="auth-field">
              <label className="auth-label" htmlFor="forgot-email">
                Email
              </label>
              <input
                id="forgot-email"
                className="auth-input"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <button type="submit" className="auth-submit-btn" disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleResetPassword} noValidate>
            <div className="auth-field">
              <label className="auth-label" htmlFor="reset-token">
                Reset Token
              </label>
              <input
                id="reset-token"
                className="auth-input"
                type="text"
                placeholder="Paste your reset token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label className="auth-label" htmlFor="reset-password">
                New Password
              </label>
              <div className="auth-input-wrap">
                <input
                  id="reset-password"
                  className="auth-input auth-input--with-toggle"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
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
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <div className="auth-footer">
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
    </div>
  );
};

export default ForgotPassword;
