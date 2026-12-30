import { useEffect, useState } from 'react';
import { createUser, deleteUser, getUsers } from '../../services/userService';
import roleEmployeeImg from '../../assets/images/role-employee.png';
import roleManagerImg from '../../assets/images/role-manager.png';
import roleProcurementImg from '../../assets/images/role-procurement.png';
import PasswordToggleButton from '../auth/PasswordToggleButton';
import '../auth/auth.css';

const ROLE_OPTIONS = [
  { value: 'employee', label: 'Employee', image: roleEmployeeImg },
  { value: 'manager', label: 'Manager', image: roleManagerImg },
  { value: 'procurement', label: 'Procurement', image: roleProcurementImg },
];

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'employee',
};

const Users = ({ currentUser }) => {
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

  const handleDelete = async (id, name) => {
    setStatus(null);
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((item) => item.id !== id));
      setStatus({ type: 'success', text: `${name} removed.` });
    } catch (error) {
      setStatus({ type: 'error', text: error.message });
    }
  };

  return (
    <>
      <div className="portal-page-header">
        <div>
          <h1 className="portal-page-title">User Management</h1>
          <p className="portal-page-subtitle">
            Create portal accounts and manage user roles in Neon DB.
          </p>
        </div>
      </div>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">Create User</h2>
            <p className="portal-card-subtitle">
              Add a new user account and assign a role.
            </p>
          </div>
        </div>

        {status && (
          <div className={`auth-message auth-message--${status.type}`} role="alert">
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="portal-form-grid">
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

            <div className="auth-field portal-form-full">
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
                <PasswordToggleButton
                  showPassword={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                />
              </div>
            </div>

            <div className="auth-field portal-form-full">
              <span className="auth-label">Role</span>
              <div
                className="auth-role-group"
                role="radiogroup"
                aria-label="Select Role"
              >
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
          </div>

          <div className="portal-actions">
            <button
              type="submit"
              className="portal-btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </section>

      <section className="portal-card">
        <div className="portal-card-header">
          <div>
            <h2 className="portal-card-title">All Users</h2>
            <p className="portal-card-subtitle">
              Accounts currently stored in Neon PostgreSQL.
            </p>
          </div>
        </div>

        {isLoadingUsers ? (
          <p className="portal-card-subtitle">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="portal-card-subtitle">No users found.</p>
        ) : (
          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(({ id, name, email, role, createdAt }) => (
                  <tr key={id}>
                    <td>{name}</td>
                    <td>{email}</td>
                    <td>
                      <span className="portal-badge">{role}</span>
                    </td>
                    <td>
                      {createdAt ? new Date(createdAt).toLocaleDateString() : '-'}
                    </td>
                    <td>
                      {currentUser?.id === id ? (
                        <span className="portal-card-subtitle">Current</span>
                      ) : (
                        <button
                          type="button"
                          className="portal-btn-danger"
                          onClick={() => handleDelete(id, name)}
                        >
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};

export default Users;
