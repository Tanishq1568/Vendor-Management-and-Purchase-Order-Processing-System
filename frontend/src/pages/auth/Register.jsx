import { useState } from 'react';
import { register } from '../../services/authService';
import registerIllustration from '../../assets/images/register-illustration.jpg';
import roleEmployeeImg from '../../assets/images/role-employee.png';
import roleManagerImg from '../../assets/images/role-manager.png';
import roleProcurementImg from '../../assets/images/role-procurement.png';
import PasswordToggleButton from './PasswordToggleButton';
import './auth.css';

const ROLE_OPTIONS = [
  { value: 'employee', label: 'Employee', image: roleEmployeeImg },
  { value: 'manager', label: 'Manager', image: roleManagerImg },
  { value: 'procurement', label: 'Procurement', image: roleProcurementImg },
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
    <div className="auth-split-page">
      <div className="auth-split-wrap">
        <div className="auth-split-card">
          <div className="auth-split-form-panel auth-split-form-panel--compact">
            <div className="auth-split-header">
              <div className="auth-logo-badge" aria-label="VMS Logo">
                VMS
              </div>
              <p className="auth-brand">Vendor Management System</p>
              <h1 className="auth-split-title">CREATE ACCOUNT</h1>
              <p className="auth-split-subtitle">
                Register a new account to sign in and get started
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
                <label className="auth-label" htmlFor="register-name">
                  Full Name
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
                    id="register-name"
                    name="name"
                    className="auth-split-input"
                    type="text"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="register-email">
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
                    id="register-email"
                    name="email"
                    className="auth-split-input"
                    type="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <span className="auth-label">Role</span>
                <div className="auth-role-group" role="radiogroup" aria-label="Select Role">
                  {ROLE_OPTIONS.map(({ value, label, image }) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={form.role === value}
                      className={`auth-role-option ${
                        form.role === value ? 'auth-role-option--active' : ''
                      }`}
                      onClick={() => setForm((prev) => ({ ...prev, role: value }))}
                    >
                      <img src={image} alt={label} className="auth-role-img" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="auth-split-row-2col">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="register-password">
                    Password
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
                      id="register-password"
                      name="password"
                      className="auth-split-input auth-split-input--with-toggle"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="6+ chars"
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />
                    <PasswordToggleButton
                      showPassword={showPassword}
                      onToggle={() => setShowPassword((prev) => !prev)}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="register-confirm-password">
                    Confirm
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
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                    </span>
                    <input
                      id="register-confirm-password"
                      name="confirmPassword"
                      className="auth-split-input"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Confirm"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="auth-split-submit-wrap">
                <button
                  type="submit"
                  className="auth-split-submit-btn"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating account...' : 'Create Account'}
                </button>
              </div>
            </form>

            {onBackToLogin && (
              <>
                <div className="auth-split-divider">Account Options</div>
                <div className="auth-footer" style={{ marginTop: 0 }}>
                  <div>
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="auth-link-btn"
                      onClick={onBackToLogin}
                    >
                      Sign In
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="auth-split-visual">
            <div className="auth-split-image-frame">
              <img
                src={registerIllustration}
                alt="Create a Vendor Management System account"
                className="auth-split-image"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
