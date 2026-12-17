import { useState } from 'react';
import { register } from '../../services/authService';
import './auth.css';

const ROLE_OPTIONS = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
  { value: 'procurement', label: 'Procurement' },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'employee',
};

const Register = ({ onBackToLogin, onRegisterSuccess }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleChange = ({ target: { name, value } }) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setStatus({
        type: 'error',
        text: 'Please fill in name, email, and password.',
      });
      return;
    }

    if (form.password.length < 6) {
      setStatus({
        type: 'error',
        text: 'Password must be at least 6 characters.',
      });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setStatus({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setIsLoading(true);
    setStatus(null);

    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      localStorage.setItem('token', data.token);
      setStatus({ type: 'success', text: data.message });
      onRegisterSuccess?.(data.user);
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
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">
            Register a new account to sign in and get started.
          </p>
        </div>

        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-label" htmlFor="register-name">
              Full Name
            </label>
            <input
              id="register-name"
              name="name"
              className="auth-input"
              type="text"
              placeholder="Jane Doe"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="register-email">
              Email
            </label>
            <input
              id="register-email"
              name="email"
              className="auth-input"
              type="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="register-role">
              Role
            </label>
            <select
              id="register-role"
              name="role"
              className="auth-input"
              value={form.role}
              onChange={handleChange}
            >
              {ROLE_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="register-password">
              Password
            </label>
            <div className="auth-input-wrap">
              <input
                id="register-password"
                name="password"
                className="auth-input auth-input--with-toggle"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={form.password}
                onChange={handleChange}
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

          <div className="auth-field">
            <label className="auth-label" htmlFor="register-confirm-password">
              Confirm Password
            </label>
            <input
              id="register-confirm-password"
              name="confirmPassword"
              className="auth-input"
              type={showPassword ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        {onBackToLogin && (
          <div className="auth-footer">
            Already have an account?{' '}
            <button
              type="button"
              className="auth-link-btn"
              onClick={onBackToLogin}
            >
              Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Register;
