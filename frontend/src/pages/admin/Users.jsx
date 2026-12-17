import { useEffect, useState } from 'react';
import { createUser, getUsers } from '../../services/userService';
import '../auth/auth.css';
import './Users.css';

const ROLE_OPTIONS = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
  { value: 'procurement', label: 'Procurement' },
  { value: 'admin', label: 'Admin' },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'employee',
};

const Users = ({ currentUser, onLogout }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [users, setUsers] = useState([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getUsers();
        setUsers(data.users);
      } catch (error) {
        setStatus({ type: 'error', text: error.message });
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchUsers();
  }, []);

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

    setIsSubmitting(true);
    setStatus(null);

    try {
      const data = await createUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      setUsers((prev) => [data.user, ...prev]);
      setForm(INITIAL_FORM);
      setStatus({
        type: 'success',
        text: `${data.user.name} (${data.user.role}) created successfully.`,
      });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <header className="admin-topbar">
          <div>
            <p className="admin-brand">VMS · Vendor Management System</p>
            <h1 className="admin-heading">User Management</h1>
          </div>
          <div className="admin-user-bar">
            <span>
              {currentUser.name} ({currentUser.role})
            </span>
            <button type="button" className="admin-logout-btn" onClick={onLogout}>
              Sign Out
            </button>
          </div>
        </header>

        <section className="admin-card">
          <h2 className="admin-card-title">Create User</h2>
          <p className="admin-card-subtitle">
            Add a new user account and save it to Neon DB.
          </p>

          {status && (
            <div className={`auth-message auth-message--${status.type}`} role="alert">
              {status.text}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="admin-form-grid">
              <div className="auth-field">
                <label className="auth-label" htmlFor="user-name">
                  Full Name
                </label>
                <input
                  id="user-name"
                  name="name"
                  className="auth-input"
                  type="text"
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="user-email">
                  Email
                </label>
                <input
                  id="user-email"
                  name="email"
                  className="auth-input"
                  type="email"
                  placeholder="jane@company.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="user-password">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <input
                    id="user-password"
                    name="password"
                    className="auth-input auth-input--with-toggle"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={handleChange}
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
                <label className="auth-label" htmlFor="user-role">
                  Role
                </label>
                <select
                  id="user-role"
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
            </div>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </section>

        <section className="admin-card">
          <h2 className="admin-card-title">All Users</h2>
          <p className="admin-card-subtitle">
            Users currently stored in your Neon PostgreSQL database.
          </p>

          {isLoadingUsers ? (
            <p className="admin-empty">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="admin-empty">No users found.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(({ id, name, email, role, createdAt }) => (
                    <tr key={id}>
                      <td>{name}</td>
                      <td>{email}</td>
                      <td>
                        <span className="admin-role-badge">{role}</span>
                      </td>
                      <td>
                        {createdAt
                          ? new Date(createdAt).toLocaleDateString()
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Users;
